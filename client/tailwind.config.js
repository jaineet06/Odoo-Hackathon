/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        display: ['"Playfair Display"', "Georgia", "serif"],
      },
      colors: {
        page: "#f8f6f1",
        surface: "#ffffff",
        brand: {
          DEFAULT: "#2d6a4f",
          light: "#52b788",
          deep: "#1b4332",
        },
        coral: {
          DEFAULT: "#e76f51",
          deep: "#d62828",
        },
        amber: { warm: "#f4a261" },
        ink: { DEFAULT: "#1a1a2e" },
        muted: { soft: "#6b7280", light: "#9ca3af" },
        border: { soft: "#e5e7eb" },
        input: { DEFAULT: "#f9faf8" },
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        "bounce-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "line-draw": {
          "0%": { height: "0" },
          "100%": { height: "100%" },
        },
      },
      animation: {
        float: "float 5s ease-in-out infinite",
        "bounce-slow": "bounce-slow 3.5s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out forwards",
      },
      boxShadow: {
        card: "0 2px 12px rgba(0,0,0,0.06)",
        "card-hover": "0 8px 30px rgba(45,106,79,0.12)",
        glass: "0 8px 32px rgba(0,0,0,0.08)",
        sidebar: "4px 0 20px rgba(0,0,0,0.04)",
      },
    },
  },
  plugins: [],
};
