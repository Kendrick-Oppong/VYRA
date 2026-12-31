<div align="center">

<img src="assets/images/icon.png" alt="VYRA logo" width="96" />

# VYRA

**A music player that feels like the room the music is in.**

Warm amber light, artwork-driven color, and a glass player that stays out of your way.

[![Expo SDK](https://img.shields.io/badge/Expo_SDK-58-000020?logo=expo&logoColor=white)](https://expo.dev)
[![React Native](https://img.shields.io/badge/React_Native-0.88-61DAFB?logo=react&logoColor=black)](https://reactnative.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![NativeWind](https://img.shields.io/badge/NativeWind-4-38BDF8?logo=tailwindcss&logoColor=white)](https://www.nativewind.dev)

</div>

VYRA is a mobile music player built with Expo and React Native. It is the native rebuild of a working web prototype, keeping the prototype's design language — a warm paper-and-amber palette, Bai Jamjuree typography, artwork-derived ambient color, and a glass mini-player docked above the tab bar — while moving to native navigation, animation, and platform-specific music access.

> [!NOTE]
> **Project status: foundation.** Navigation, theming, and the custom tab bar + mini-player shell are implemented. Android scans device audio after audio access is granted; iOS imports user-selected files into app-private storage. Audio playback and lyrics are not wired up yet. The feature set below describes the prototype experience VYRA is being built toward.

## The experience

- **Home** — a configurable listening space: featured album, continue listening, recent plays, heavy rotation, made-for-you picks, favorite albums, artists, playlists, and mood collections.
- **Explore** — browse albums, artists, genres, and moods with artwork-tinted detail pages.
- **Library** — songs, albums, artists, playlists (including smart playlists), genres, folders, favorites, downloads, and a library health view for missing or unsupported files. Local audio import with a review step.
- **Now Playing** — artwork, immersive, and compact player modes with a seekable queue, repeat/shuffle, sleep timer, and crossfade/gapless playback.
- **Lyrics** — synced karaoke (word-level), line, plain, and translated modes; LRC / enhanced-LRC / TXT import; online lookup via LRCLIB and Musixmatch; floating lyrics and a Lyrics Studio editor.
- **Visuals** — eight visualizer modes (spectrum, circular, waveform, particles, ambient, landscape, minimal, reactive) with dynamic or fixed color themes.
- **Sonic Lab** — EQ presets, bass boost, treble, virtualizer, reverb, balance, playback speed and pitch, loudness normalization, ReplayGain, and per-output profiles (wired, Bluetooth, speakers, car).
- **Share Studio** — share cards for songs, albums, artists, playlists, lyrics, and listening DNA.
- **Settings** — appearance (dynamic artwork colors, text scale, high contrast, reduced motion), playback, lyrics, library, accessibility, privacy, and integrations.

The bundled catalog uses Kevin MacLeod recordings licensed [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) from [incompetech.com](https://incompetech.com), with per-track attribution.

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS)
- [pnpm](https://pnpm.io)
- Android Studio with the Android SDK, plus an Android emulator or connected device

### Build and run on Android

```bash
pnpm install
npx @expo/agent-cli dev --android --dev-client --local
```

The first run generates the native Android project, builds and installs a development client, then starts the app. This is a development build, not a store release. Keep using it for Android audio-library testing; Expo Go does not provide full access to Android media.

| Command | Description |
| --- | --- |
| `npx @expo/agent-cli dev --android --dev-client --local` | Build/install the Android development client and start the app |
| `pnpm start` | Start the development server for an already-installed client |
| `pnpm android` | Start the server and open the Android app |
| `pnpm lint` | Run ESLint (expo config) |

> [!TIP]
> This repo is developed alongside the [`@expo/agent-cli`](https://www.npmjs.com/package/@expo/agent-cli) toolchain. If you use it, `npx @expo/agent-cli typecheck`, `lint`, and `smoke` are the verification gates before calling a change done.

> [!IMPORTANT]
> Android audio access is declared in the native app manifest. After changing the permission configuration, rebuild and reinstall the Android app; restarting the development server does not update an installed app's manifest.

## Project structure

```
src/
├── app/                        # Expo Router routes (every file is a screen)
│   ├── _layout.tsx             # Root stack: fonts, theme, modals and sheets
│   ├── (tabs)/                 # Home, Explore, Library, Profile
│   │   ├── _layout.tsx         # VyraTabBar (glass tab bar) + mini-player
│   │   └── <tab>/              # Each tab owns a stack with a shared header
│   ├── now-playing.tsx         # Full-screen player (modal)
│   ├── queue.tsx               # Queue (bottom sheet)
│   ├── lyrics-studio.tsx       # Lyrics editor (bottom sheet)
│   ├── search.tsx              # Search
│   ├── visuals.tsx             # Visualizer surface
│   ├── sonic-lab.tsx           # Audio effects lab
│   ├── onboarding.tsx          # First-run flow
│   ├── settings/[section].tsx  # Settings subpages
│   └── details/[type]/[id].tsx # Album / artist / playlist details
├── components/
│   ├── navigation/             # Tab bar, mini-player accessory, tab stack header
│   └── ui/                     # Shared screen primitives
├── constants/                  # Tab metadata and app-wide configuration
├── features/
│   ├── library/                # Platform-aware local audio access
│   └── onboarding/             # First-run flow and step content
└── theme/                      # palette.json + color-scheme hook
assets/                         # Icons, splash, album artwork
```

Non-route code (components, hooks, utilities, data) lives outside `src/app/`. Feature code gets its own home under `src/` as the player is built out.

## Design system

One source of truth: [`src/theme/palette.json`](src/theme/palette.json), exposed as Tailwind colors in [`tailwind.config.js`](tailwind.config.js). Light is warm paper (`#F4F3F0`) with burnt amber (`#C7762B`); dark is near-black (`#08080B`) with lifted amber (`#E5954A`). Both modes carry canvas/surface/elevated layers, ink/secondary/muted text, and a glass surface for the player chrome.

Typography is [Bai Jamjuree](https://fonts.google.com/specimen/Bai+Jamjuree), loaded before the splash screen hides and available as `font-sans` and `font-display`.

Style with NativeWind `className` on React Native components:

```tsx
<View className="gap-4 rounded-2xl bg-surface p-4 dark:bg-surface-dark">
  <Text className="font-display text-lg text-ink dark:text-ink-dark">
    Hello, VYRA
  </Text>
</View>
```

Motion uses Reanimated 4 (spring tab transitions, zoom-in active icons); icons are Ionicons via `@expo/vector-icons` so one family covers iOS and Android.

## Roadmap

Built from the prototype, roughly in order:

1. **Audio engine** — playback, queue, repeat/shuffle, media session / lock-screen controls
2. **Library** — catalog, local audio import and review, favorites, playlists
3. **Now Playing & mini-player** — live track state, seek, player modes
4. **Lyrics** — synced rendering, LRC import, online providers, Lyrics Studio
5. **Visuals & Sonic Lab** — visualizer canvas, EQ and effects
6. **Personalization** — dynamic artwork colors, home layout, settings, share studio

## Reference prototype

The web prototype lives outside this repo at `../expo/sonora` (Vite + React + Tailwind 4). It is the behavioral and visual reference for every feature above — consult its `src/components/` views and `src/store/useSonoraStore.ts` when implementing a screen natively.
