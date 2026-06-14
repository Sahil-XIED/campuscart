// campuscart-frontend/tailwind.config.js
import { fontFamily } from 'tailwindcss/defaultTheme';

export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', ...fontFamily.sans],
      },
      fontSize: {
        'display': ['2.5rem', { lineHeight: '1.15', fontWeight: '500', letterSpacing: '-0.02em' }],
        'h1':      ['1.875rem', { lineHeight: '1.2',  fontWeight: '500', letterSpacing: '-0.015em' }],
        'h2':      ['1.5rem',   { lineHeight: '1.3',  fontWeight: '500', letterSpacing: '-0.01em' }],
        'h3':      ['1.25rem',  { lineHeight: '1.4',  fontWeight: '500' }],
        'h4':      ['1.0625rem',{ lineHeight: '1.5',  fontWeight: '500' }],
      },
      borderRadius: {
        'xl':  '16px',
        '2xl': '20px',
        '3xl': '28px',
      },
      animation: {
        'float':       'float 6s ease-in-out infinite',
        'float-slow':  'float 8s ease-in-out infinite',
        'float-fast':  'float 4s ease-in-out infinite',
        'fade-up':     'fadeUp .5s ease forwards',
        'pulse-soft':  'pulseSoft 2s ease-in-out infinite',
        'bounce-dot':  'bounceDot .8s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%,100%': { transform: 'translateY(0px)' },
          '50%':     { transform: 'translateY(-20px)' },
        },
        fadeUp: {
          from: { opacity: '0', transform: 'translateY(16px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        pulseSoft: {
          '0%,100%': { opacity: '1' },
          '50%':     { opacity: '0.5' },
        },
        bounceDot: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%':     { transform: 'translateY(-4px)' },
        },
      },
      boxShadow: {
        'card':    '0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04)',
        'card-md': '0 4px 12px rgba(0,0,0,0.07), 0 2px 4px rgba(0,0,0,0.04)',
        'card-lg': '0 8px 24px rgba(0,0,0,0.08), 0 2px 8px rgba(0,0,0,0.04)',
        'glow':    '0 0 0 4px rgba(99,102,241,0.15)',
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};