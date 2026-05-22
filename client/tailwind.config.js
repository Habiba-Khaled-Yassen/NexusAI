/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
      },
      colors: {
        blue: {
          50:  '#FAF0F2',
          100: '#F2E8EA',
          200: '#E0C5CA',
          300: '#C99AA2',
          400: '#A8636E',
          500: '#7A1828',
          600: '#560E1B',
          700: '#3A0912',
          800: '#2A0709',
          900: '#1A0406',
        },
        gray: {
          50:  '#FAF5EE',
          100: '#F5EDE3',
          200: '#EDE0CF',
          300: '#D0BBA0',
          400: '#B09A80',
          500: '#8A7060',
          600: '#6B5244',
          700: '#4A3428',
          800: '#2E1E14',
          900: '#1A0E0A',
        },
      },
      borderRadius: {
        'xl':  '12px',
        '2xl': '18px',
        '3xl': '24px',
      },
      boxShadow: {
        'sm':      '0 1px 4px rgba(86,14,27,0.08)',
        'DEFAULT': '0 4px 16px rgba(86,14,27,0.10)',
        'md':      '0 4px 16px rgba(86,14,27,0.12)',
        'lg':      '0 8px 32px rgba(86,14,27,0.16)',
      },
    },
  },
  plugins: [],
}