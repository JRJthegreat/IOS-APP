/** @type {import('tailwindcss').Config} */
// NativeWind v4 requires Tailwind v3 (pinned ^3.4.17). Do not upgrade to v4.
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  // Class-based dark mode, driven by NativeWind's setColorScheme('system') in
  // src/app/_layout.tsx. Follows the OS theme on native AND avoids the web
  // color-scheme observer error that 'media' triggers under react-native-web.
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Brand palette — keep in sync with src/constants/theme.ts (Colors).
        brand: {
          DEFAULT: '#208AEF',
          50: '#EAF3FE',
          100: '#D5E7FD',
          200: '#ABCFFB',
          300: '#80B6F9',
          400: '#569EF5',
          500: '#208AEF',
          600: '#1A6FBF',
          700: '#13538F',
          800: '#0D3860',
          900: '#061C30',
        },
      },
    },
  },
  plugins: [],
};
