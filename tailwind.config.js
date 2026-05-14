/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        sand: '#C2956C',
        water: '#4A90D9',
        fire: '#FF4500',
        lava: '#CF1020',
        ice: '#B0E0FF',
        acid: '#39FF14',
        metal: '#9EA3AD',
        wood: '#8B4513',
        stone: '#808080',
        plant: '#228B22',
        snow: '#FFFAFA',
        oil: '#2C2416',
      },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        shimmer: 'shimmer 2s linear infinite',
        'float-up': 'float-up 0.6s ease-out forwards',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'float-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        glow: '0 0 20px rgba(99, 102, 241, 0.4)',
        'glow-sm': '0 0 10px rgba(99, 102, 241, 0.3)',
        neubrutalism: '4px 4px 0px #000',
        'neubrutalism-lg': '6px 6px 0px #000',
      },
    },
  },
  plugins: [],
}
