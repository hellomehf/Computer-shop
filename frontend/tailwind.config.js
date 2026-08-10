/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#18183D',
        'bg-dark': '#111233',
        orange: '#F47A2C',
        teal: '#39D0C8',
        cyan: '#7DF9FF',
        cream: '#F6E8C5',
        purple: '#6A46A7',
        yellow: '#FFD04A',
        border: '#2B2558',
        'win-face': '#23214f',
        'win-face-2': '#2c2a63',
      },
      fontFamily: {
        display: ['"Press Start 2P"', 'monospace'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
      },
      boxShadow: {
        hard: '4px 4px 0 0 #000',
        'hard-sm': '3px 3px 0 0 #000',
        'hard-lg': '6px 6px 0 0 #000',
        'hard-none': '0 0 0 0 #000',
        'inset-border': 'inset 0 0 0 2px var(--bg-dark)',
      },
      keyframes: {
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        marquee: {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(-50%)' },
        },
        blink: {
          '50%': { opacity: '0' },
        },
        sparkle: {
          '0%, 100%': { opacity: '0.2', transform: 'scale(0.8)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '92%': { opacity: '1' },
          '93%': { opacity: '0.85' },
          '94%': { opacity: '1' },
        },
        drift: {
          from: { transform: 'translateY(0) translateX(0)' },
          to: { transform: 'translateY(-120vh) translateX(20px)' },
        },
        fadeout: {
          to: { opacity: '0', visibility: 'hidden', pointerEvents: 'none' },
        },
      },
      animation: {
        floaty: 'floaty 4s ease-in-out infinite',
        'marquee-14': 'marquee 14s linear infinite',
        'blink-1': 'blink 1s steps(1) infinite',
        sparkle: 'sparkle 1.8s infinite',
        'crt-flicker': 'flicker 6s infinite',
        fadeout: 'fadeout .3s forwards',
      },
    },
  },
  plugins: [],
}
