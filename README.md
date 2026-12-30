# Sonora

Sonora is an Expo music player based on the separate Sonora prototype. It uses Expo Router for navigation and NativeWind for Tailwind-style classes on React Native components.

## Get started

```bash
pnpm install
pnpm start
```

## App structure

- `src/app/` — Expo Router routes and layouts.
- `src/app/(tabs)/` — the Home, Explore, Library, and Profile tab routes, each with its own stack.
- `src/components/navigation/` — shared tab-stack header and mini-player accessory.
- `src/components/ui/` — shared placeholder screen used until feature UI is implemented.
- `src/constants/` — shared app-wide configuration, including tab metadata.
- `src/theme/palette.json` — the prototype's light and dark colors.
- `src/features/` — add feature-specific code here as the player is built.
- `assets/` — bundled app images and assets.

Secondary routes are already scaffolded for onboarding, search, now playing, queue, lyrics, visuals, Sonic Lab, settings, and album/artist/playlist details. These screens are navigation-ready placeholders; they do not implement playback or library behavior yet.

The navigation and header use Ionicons from `@expo/vector-icons`, so the same icon family is available across iOS, Android, and web.

## Styling and fonts

Use `className` on React Native components for common layout and typography, for example:

```tsx
<View className="gap-4 rounded-2xl bg-surface p-4 dark:bg-surface-dark">
  <Text className="font-display text-lg text-ink dark:text-ink-dark">
    Hello, Sonora
  </Text>
</View>
```

Shared colors live in `src/theme/palette.json` and are exposed as Tailwind colors in `tailwind.config.js`. Bai Jamjuree is loaded before the app hides its splash screen; the font family is available to Tailwind's `font-sans` and `font-display` utilities.
