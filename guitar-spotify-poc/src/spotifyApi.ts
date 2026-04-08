export type PlaybackState = {
  is_playing: boolean;
  progress_ms: number;
  item: { id: string; name: string; artists: { name: string }[] } | null;
};

export async function fetchPlaybackState(accessToken: string): Promise<PlaybackState | null> {
  const res = await fetch('https://api.spotify.com/v1/me/player', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (res.status === 204) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Spotify player: ${res.status} ${text}`);
  }

  return res.json() as Promise<PlaybackState>;
}

export async function startPlayback(accessToken: string, trackUri: string): Promise<void> {
  const res = await fetch('https://api.spotify.com/v1/me/player/play', {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ uris: [trackUri] }),
  });

  if (res.status === 204) return;
  if (res.status === 404) {
    throw new Error('No active Spotify device. Open Spotify on phone/desktop and try again.');
  }
  const text = await res.text();
  throw new Error(`Spotify play: ${res.status} ${text}`);
}
