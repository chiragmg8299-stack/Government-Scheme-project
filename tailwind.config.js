/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}"
  ],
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
        "background-light": "#FDF8EC",
        "background-dark": "#1a1511",
        "card-light": "#FFFFFF",
        "card-dark": "#2c2a27",
        "bot-bubble-light": "#F0FDF4",
        "bot-bubble-dark": "#1c2a20",
        "text-light": "#1B2A38",
        "text-dark": "#E5E7EB",
        "text-subtle-light": "#5C6B7A",
        "text-subtle-dark": "#9CA3AF",
        "border-light": "#E6DEC8",
        "border-dark": "#3A352E",
      },
      fontFamily: {
        display: ["Inter", "sans-serif"],
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        lg: "1rem",
        xl: "1.5rem",
        "2xl": "1.5rem",
        full: "9999px",
      },
      boxShadow: {
        soft: "0 4px 12px -1px rgba(27, 64, 107, 0.08), 0 2px 4px -2px rgba(0, 0, 0, 0.04)",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};