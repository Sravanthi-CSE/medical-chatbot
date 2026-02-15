/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',     // main blue
        secondary: '#1e40af',   // dark blue
        lightblue: '#dbeafe',   // background blue
        slate: {
          850: '#1e293b',
        },
      },
    },
  },
  plugins: [],
};
