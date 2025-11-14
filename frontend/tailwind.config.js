/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bridge-blue': '#2563eb',
        'bridge-green': '#10b981',
        'bridge-orange': '#f59e0b',
        'bridge-red': '#ef4444',
      }
    },
  },
  plugins: [],
}
