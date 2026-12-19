/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ink: '#080d0a',
        panel: '#111a14',
        line: '#203027',
        green: '#16c784',
        muted: '#91a097'
      },
      boxShadow: {
        glow: '0 0 35px rgba(22,199,132,.12)'
      }
    }
  },
  plugins: []
}
