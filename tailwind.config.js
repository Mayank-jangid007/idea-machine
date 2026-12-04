/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './lib/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#F5F1E8',
        ink: '#141414',
        poster: '#E63A22',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Arial Narrow', 'Impact', 'sans-serif'],
        sans: ['var(--font-body)', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
