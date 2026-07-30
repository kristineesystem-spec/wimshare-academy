/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './pages/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        wimshare: {
          primary: '#E88BA3',
          secondary: '#F5A5B8',
          accent: '#FFD4A3',
          support: '#C9E4DE',
          background: '#FDF7F5',
          dark: '#2D2D2D',
        },
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
