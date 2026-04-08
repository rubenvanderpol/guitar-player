# guitar-player

## `guitar-spotify-poc`

React Native (Expo) proof of concept: read-only chord view synced to **Spotify Web API** playback (OAuth + polling). No editor.

Setup:

1. [Spotify Developer Dashboard](https://developer.spotify.com/dashboard): create an app, add **Redirect URI** shown in the app screen (e.g. `guitar-spotify-poc://spotify-auth`).
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_SPOTIFY_CLIENT_ID`.
3. `cd guitar-spotify-poc && npm install && npx expo start` then run on Android.

Requires **Spotify Premium** for `PUT /me/player/play` on mobile; playback state may still work for discovery depending on account and device.
