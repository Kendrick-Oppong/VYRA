/** @type {import('tailwindcss').Config} */
const palette = require("./src/theme/palette.json");

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: palette.light.canvas,
        "canvas-dark": palette.dark.canvas,
        surface: palette.light.surface,
        "surface-dark": palette.dark.surface,
        elevated: palette.light.elevated,
        "elevated-dark": palette.dark.elevated,
        ink: palette.light.text,
        "ink-dark": palette.dark.text,
        secondary: palette.light.secondary,
        "secondary-dark": palette.dark.secondary,
        muted: palette.light.muted,
        "muted-dark": palette.dark.muted,
        accent: palette.light.accent,
        "accent-dark": palette.dark.accent,
        "accent-soft": palette.light.accentSoft,
        "accent-soft-dark": palette.dark.accentSoft,
        "accent-contrast": palette.light.accentContrast,
        "accent-contrast-dark": palette.dark.accentContrast,
        border: palette.light.border,
        "border-dark": palette.dark.border,
      },
      fontFamily: {
        sans: ["Bai Jamjuree", "sans-serif"],
        display: ["Bai Jamjuree", "sans-serif"],
        mono: ["monospace"],
      },
    },
  },
  plugins: [],
};
