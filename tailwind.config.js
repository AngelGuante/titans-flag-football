/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        titans: {
          black: '#0A0A0A',
          obsidian: '#111111',
          cardDark: '#141414',
          surfaceDark: '#171717',
          borderDark: '#262626',
          mutedDark: '#A3A3A3',
          surfaceLight: '#F5F5F5',
          borderLight: '#E5E5E5',
          mutedLight: '#737373',
          crimson: '#C81E2B',
          crimsonHover: '#A81824',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
