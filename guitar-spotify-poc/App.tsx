import Constants from 'expo-constants';
import { TokenResponse } from 'expo-auth-session';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { ChordView } from './src/ChordView';
import { chordAtProgressMs, DEMO_CHORDS, DEMO_TRACK_ID } from './src/demoChordMap';
import { fetchPlaybackState, startPlayback } from './src/spotifyApi';
import { getSpotifyRedirectUri, promptSpotifyLogin, refreshSpotifyToken } from './src/spotifyAuth';

const DEMO_URI = `spotify:track:${DEMO_TRACK_ID}`;

function getClientId(): string {
  const id = Constants.expoConfig?.extra?.spotifyClientId as string | undefined;
  return (id && id.trim()) || '';
}

async function ensureAccessToken(clientId: string, token: TokenResponse): Promise<TokenResponse> {
  if (token.shouldRefresh() && token.refreshToken) {
    return refreshSpotifyToken(clientId, token.refreshToken);
  }
  return token;
}

export default function App() {
  const clientId = useMemo(() => getClientId(), []);
  const [token, setToken] = useState<TokenResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playback, setPlayback] = useState<Awaited<ReturnType<typeof fetchPlaybackState>>>(null);

  const connect = useCallback(async () => {
    if (!clientId) {
      setError('Set EXPO_PUBLIC_SPOTIFY_CLIENT_ID (see README).');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const t = await promptSpotifyLogin(clientId);
      if (!t) {
        setError('Sign-in cancelled.');
        return;
      }
      setToken(t);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [clientId]);

  const playDemo = useCallback(async () => {
    if (!token || !clientId) return;
    setBusy(true);
    setError(null);
    try {
      const fresh = await ensureAccessToken(clientId, token);
      if (fresh !== token) setToken(fresh);
      await startPlayback(fresh.accessToken, DEMO_URI);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  }, [clientId, token]);

  useEffect(() => {
    if (!token || !clientId) return;

    let cancelled = false;
    const tick = async () => {
      try {
        const fresh = await ensureAccessToken(clientId, token);
        if (cancelled) return;
        if (fresh !== token) setToken(fresh);
        const state = await fetchPlaybackState(fresh.accessToken);
        if (!cancelled) setPlayback(state);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : String(e));
      }
    };

    tick();
    const id = setInterval(tick, 1500);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [clientId, token]);

  const trackId = playback?.item?.id ?? null;
  const matchesDemo = trackId === DEMO_TRACK_ID;
  const progressMs = playback?.progress_ms ?? 0;
  const activeChord = matchesDemo
    ? chordAtProgressMs(progressMs, DEMO_CHORDS)?.chord ?? '—'
    : '—';
  const trackTitle = playback?.item
    ? `${playback.item.name} — ${playback.item.artists.map((a) => a.name).join(', ')}`
    : 'Nothing playing';

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <StatusBar style="light" />
      <Text style={styles.title}>Chord + Spotify POC</Text>
      <Text style={styles.hint}>
        Register this redirect URI in Spotify Dashboard:{'\n'}
        <Text style={styles.mono}>{getSpotifyRedirectUri()}</Text>
      </Text>

      {!clientId ? (
        <Text style={styles.warn}>Add EXPO_PUBLIC_SPOTIFY_CLIENT_ID to your environment before running.</Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          style={[styles.btn, styles.btnPrimary, (!clientId || busy) && styles.btnDisabled]}
          onPress={connect}
          disabled={!clientId || busy}
        >
          {busy && !token ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Connect Spotify</Text>}
        </Pressable>
        <Pressable
          style={[styles.btn, styles.btnSecondary, (!token || busy) && styles.btnDisabled]}
          onPress={playDemo}
          disabled={!token || busy}
        >
          <Text style={styles.btnTextDark}>Start demo track</Text>
        </Pressable>
      </View>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {token ? (
        <ChordView
          chord={matchesDemo ? activeChord : '—'}
          trackTitle={trackTitle}
          progressMs={progressMs}
          isPlaying={playback?.is_playing ?? false}
        />
      ) : (
        <Text style={styles.placeholder}>Connect to load playback and chords.</Text>
      )}

      {!matchesDemo && token && playback?.item ? (
        <Text style={styles.note}>
          Chord map is bound to the demo track only. Press &quot;Start demo track&quot; or play that song in Spotify.
        </Text>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    backgroundColor: '#0d0d0f',
    padding: 20,
    paddingTop: 56,
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 12,
  },
  hint: {
    color: '#888',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 20,
    lineHeight: 18,
  },
  mono: {
    fontFamily: 'monospace',
    color: '#aaa',
    fontSize: 11,
  },
  warn: {
    color: '#c9a227',
    textAlign: 'center',
    marginBottom: 12,
    paddingHorizontal: 8,
  },
  actions: {
    gap: 10,
    width: '100%',
    maxWidth: 360,
    marginBottom: 16,
  },
  btn: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  btnPrimary: {
    backgroundColor: '#1db954',
  },
  btnSecondary: {
    backgroundColor: '#e8e8e8',
  },
  btnDisabled: {
    opacity: 0.5,
  },
  btnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  btnTextDark: {
    color: '#111',
    fontWeight: '700',
    fontSize: 16,
  },
  error: {
    color: '#ff6b6b',
    marginBottom: 12,
    textAlign: 'center',
  },
  placeholder: {
    color: '#666',
    marginTop: 24,
  },
  note: {
    color: '#777',
    fontSize: 13,
    marginTop: 20,
    textAlign: 'center',
    maxWidth: 340,
    lineHeight: 20,
  },
});
