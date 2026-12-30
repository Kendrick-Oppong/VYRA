/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        canvas: "#f6f5f0",
        "canvas-dark": "#11130f",
        surface: "#ffffff",
        "surface-dark": "#1b1e19",
        ink: "#20231f",
        "ink-dark": "#f4f4ec",
        muted: "#72786e",
        "muted-dark": "#a7ad9e",
        accent: "#c5e86c",
        "accent-dark": "#d2f28b",
      },
    },
  },
  plugins: [],
};
