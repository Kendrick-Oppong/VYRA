# Sonora

Sonora is an Expo music-player app built with Expo Router and NativeWind. NativeWind lets you style React Native components with Tailwind-style `className` utilities; the app still uses native `View`, `Text`, and other React Native components rather than browser HTML.

## Get started

```bash
pnpm install
pnpm start
```

## Project layout

- `src/app/` — Expo Router screens and navigation layouts. Files here become routes.
- `src/components/` — reusable UI shared by more than one screen.
- `src/features/` — music-specific areas such as library, playlists, or playback as they are added.
- `assets/` — images, icons, and other bundled assets.
- `global.css` — NativeWind's Tailwind entry point.
- `tailwind.config.js` — shared color tokens and the files Tailwind scans for class names.

Keep route screens in `src/app/`; put feature logic and reusable UI outside it so Expo Router does not mistake helper files for screens.

## Styling

Use `className` on React Native components for layout and common styles:

```tsx
<View className="gap-4 rounded-2xl bg-surface p-4 dark:bg-surface-dark">
  <Text className="text-lg font-semibold text-ink dark:text-ink-dark">
    Hello, Sonora
  </Text>
</View>
```

Add or adjust shared colors in `tailwind.config.js` instead of repeating color values across screens. System light/dark appearance is supported with Tailwind's `dark:` variants.
