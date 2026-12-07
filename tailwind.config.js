/** @type {import('tailwind.config.js')} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        arabic: ['Tajawal', 'Cairo', 'system-ui', 'sans-serif'],
      },
      colors: {
        night: {
          950: '#0a0e14',
          900: '#0e131c',
          800: '#141b28',
          700: '#1c2637',
          600: '#26334a',
        },
        gold: {
          300: '#f7e3a1',
          400: '#eed183',
          500: '#dcb75f',
          600: '#b8923f',
          700: '#8f6f2c',
        },
      },
      boxShadow: {
        glow: '0 0 24px rgba(220, 183, 95, 0.25)',
        'glow-sm': '0 0 12px rgba(220, 183, 95, 0.2)',
      },
    },
  },
  plugins: [],
};
