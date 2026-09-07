import type { Config } from "tailwindcss";

export default {
  darkMode: 'class',
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          900: '#1e3a8a',
        },
        accent: {
          light: '#ff7e5f',
          DEFAULT: '#ff5a5f',
          dark: '#e0484d',
        },
        dark: {
          50: '#1e293b',
          100: '#0f172a',
          200: '#0b0f17',
          300: '#05070a',
        }
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.36)',
        'glow': '0 0 25px rgba(37, 99, 235, 0.4)',
        'glow-accent': '0 0 25px rgba(255, 90, 95, 0.4)',
      },
      backdropBlur: {
        'xs': '2px',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'spin-slow': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'pulse-slow': {
          '0%, 100%': { transform: 'scale(1.05)', opacity: '1' },
          '50%': { transform: 'scale(1.08)', opacity: '0.92' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'spin-slow': 'spin-slow 20s linear infinite',
        'pulse-slow': 'pulse-slow 8s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;
