/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e6f7f5',
          100: '#b3e8e0',
          200: '#80d9cc',
          300: '#4dcab7',
          400: '#1abba3',
          500: '#00d09c',
          600: '#00b386',
          700: '#009670',
          800: '#007a5a',
          900: '#005d44',
        },
        dark: {
          bg: '#0f0f0f',
          card: '#1a1a1a',
          border: '#2d2d2d',
          text: '#e5e5e5',
          muted: '#a3a3a3',
        },
      },
    },
  },
  plugins: [],
}