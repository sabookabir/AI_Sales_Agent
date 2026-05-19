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
        card: "#12141A",
        cardHover: "#161922",
        border: "#202330",
        primary: "#6C63FF",
        primaryHover: "#5B52E8",
        textMain: "#EDEDF0",
        textMuted: "#878C9E",
        success: "#00C389",
        warning: "#EAB308",
        danger: "#F43F5E",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        mono: ["monospace"],
      },
      boxShadow: {
        sm: "0 1px 2px 0 rgba(0, 0, 0, 0.4)",
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'color-cycle': {
          '0%, 100%': { filter: 'hue-rotate(0deg)' },
          '50%': { filter: 'hue-rotate(45deg)' }
        },
        'gradient-x': {
          '0%, 100%': {
              'background-size': '200% 200%',
              'background-position': 'left center'
          },
          '50%': {
              'background-size': '200% 200%',
              'background-position': 'right center'
          }
        }
      },
      animation: {
        'fade-in': 'fade-in 0.3s ease-out forwards',
        'slide-up': 'slide-up 0.4s ease-out forwards',
        'color-cycle': 'color-cycle 4s ease-in-out infinite',
        'gradient-x': 'gradient-x 3s ease infinite',
      }
    },
  },
  plugins: [],
};
export default config;
