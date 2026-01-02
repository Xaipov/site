/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f3f7ff',
          100: '#dce7ff',
          200: '#b8c9ff',
          300: '#8ba5ff',
          400: '#5d7fff',
          500: '#355af5',
          600: '#2947d2',
          700: '#1f36a8',
          800: '#172a82',
          900: '#11205f'
        }
      },
      fontFamily: {
        display: ['"DM Sans"', 'Segoe UI', 'sans-serif'],
        body: ['"DM Sans"', 'Segoe UI', 'sans-serif']
      }
    }
  },
  plugins: []
};
