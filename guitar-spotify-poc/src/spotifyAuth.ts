import {
  AuthRequest,
  AuthSessionResult,
  exchangeCodeAsync,
  makeRedirectUri,
  refreshAsync,
  TokenResponse,
} from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

const SPOTIFY_DISCOVERY = {
  authorizationEndpoint: 'https://accounts.spotify.com/authorize',
  tokenEndpoint: 'https://accounts.spotify.com/api/token',
} as const;

export const SPOTIFY_SCOPES = [
  'user-read-playback-state',
  'user-read-currently-playing',
  'user-modify-playback-state',
] as const;

export function getSpotifyRedirectUri(): string {
  return makeRedirectUri({ scheme: 'guitar-spotify-poc', path: 'spotify-auth' });
}

export async function promptSpotifyLogin(clientId: string): Promise<TokenResponse | null> {
  const redirectUri = getSpotifyRedirectUri();
  const request = new AuthRequest({
    clientId,
    redirectUri,
    scopes: [...SPOTIFY_SCOPES],
    usePKCE: true,
  });

  const result: AuthSessionResult = await request.promptAsync(SPOTIFY_DISCOVERY);

  if (result.type !== 'success' || !result.params.code) {
    return null;
  }

  const codeVerifier = request.codeVerifier;
  if (!codeVerifier) {
    throw new Error('PKCE code verifier missing');
  }

  return exchangeCodeAsync(
    {
      clientId,
      code: result.params.code,
      redirectUri,
      extraParams: { code_verifier: codeVerifier },
    },
    SPOTIFY_DISCOVERY
  );
}

export async function refreshSpotifyToken(
  clientId: string,
  refreshToken: string
): Promise<TokenResponse> {
  return refreshAsync({ clientId, refreshToken }, SPOTIFY_DISCOVERY);
}
