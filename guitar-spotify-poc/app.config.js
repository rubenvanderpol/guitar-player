/**
 * @param {{ config: import('expo/config').ExpoConfig }} param0
 */
module.exports = ({ config }) => ({
  ...config,
  scheme: 'guitar-spotify-poc',
  extra: {
    spotifyClientId: process.env.EXPO_PUBLIC_SPOTIFY_CLIENT_ID ?? '',
  },
});
