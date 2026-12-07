import { join } from 'path';

export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        walnut: {
          50: '#f8f4f0',
          100: '#f0e9df',
          200: '#e1d4c5',
          300: '#cfae97',
          400: '#a57e5a',
          500: '#7C2D12',
          600: '#65250e',
          700: '#511d0b',
          800: '#401508',
          900: '#300d05',
        },
        orange: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923b',
          500: '#E26F00',
          600: '#c25a00',
          700: '#9d5000',
          800: '#7a3d00',
          900: '#5a2d00',
        },
        yellow: {
          50: '#fefce8',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fBBF24',
          500: '#FACC15',
          600: '#eab308',
          700: '#ca8a04',
          800: '#A16207',
          900: '#854d0e',
        },
        cream: {
          50: '#FEF9E7',
          100: '#F5E9D1',
          200: '#EBD3B9',
          300: '#D7B58F',
          400: '#C39865',
          500: '#AF7A3B',
          600: '#9B622F',
          700: '#874A23',
          800: '#733217',
          900: '#5f1a0b',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      animation: {
        'bounce-slow': 'bounce 2s infinite',
        'float': 'float 4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
      },
    },
  },
  plugins: [],
};