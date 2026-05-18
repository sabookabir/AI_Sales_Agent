import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0D0F14",
        card: "#1A1D27",
        border: "#2A2D3E",
        primary: "#6C63FF",
        secondary: "#00D4AA",
        textMain: "#E8E9F0",
        textMuted: "#8B8FA8",
      },
      fontFamily: {
        sans: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
