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
        val: {
          red: '#ff4655',
          dark: '#0f1923',
          card: '#1f2937',
          accent: '#fa4454',
          gray: '#768079'
        },
        lol: {
          gold: '#c8aa6e',
          blue: '#0ac8b9',
          dark: '#010a13',
          card: '#111e2e',
          accent: '#005a82'
        }
      }
    },
  },
  plugins: [],
}
