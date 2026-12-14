/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#135D3B",
          light: "#135D3B",
          dark: "#22C55E",
        },
        saffron: "#E86A24",
        navy: "#1B406B",

        // Light mode
        "background-light": "#FDF8EC",
        "card-light": "#FFFFFF",
        "bot-bubble-light": "#F0FDF4",
        "text-light": "#1B2A38",
        "text-subtle-light": "#64748B",
        "border-light": "#E6DEC8",

        // Sleek Deep Slate Night Mode
        "background-dark": "#0F172A",
        "card-dark": "#1E293B",
        "bot-bubble-dark": "#1E293B",
        "text-dark": "#F1F5F9",
        "text-subtle-dark": "#94A3B8",
        "border-dark": "#334155",
      },
      fontFamily: {
        display: ["Public Sans", "Noto Sans Devanagari", "Noto Sans Kannada", "sans-serif"],
      },
    },
  },
  plugins: [],
};
