/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        clalit: { green: '#00A651', teal: '#1BB7E6', deep: '#007A3D' },
        night: { 900: '#030814', 800: '#06102A', 700: '#0B1B3F', 600: '#12285A' },
        gold: { 300: '#FFE79A', 400: '#FFD54A', 500: '#F5B700', 600: '#C98A00' },
      },
      fontFamily: {
        display: ['Bungee', 'Rubik', 'Impact', 'sans-serif'],
        heb: ['Rubik', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
