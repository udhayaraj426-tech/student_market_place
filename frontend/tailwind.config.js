/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#03001e', // Dark space background
          deep: '#0a1128', // Deep Blue
          blue: '#1c2541', // Slate Blue
          ice: '#00b4d8',  // Ice Blue Accent
          light: '#caf0f8', // Soft Ice Blue Text/Glow
          glass: 'rgba(10, 17, 40, 0.45)', // Translucent Glass fill
        }
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 180, 216, 0.15)',
        'glass-glow': '0 0 20px 2px rgba(0, 180, 216, 0.3)',
      }
    },
  },
  plugins: [],
}
