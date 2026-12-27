/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['"Space Grotesk"', 'Inter', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        obsidian: {
          950: '#04070d',
          900: '#070c16',
          850: '#0a1220',
          800: '#0f1a2d',
          700: '#16243d',
          600: '#1f3150',
        },
        gold: {
          100: '#fbf3dc',
          200: '#f3e1b0',
          300: '#e8cc82',
          400: '#d8b65c',
          500: '#c59d3f',
          600: '#a37e2d',
          700: '#7e5f20',
        },
      },
      animation: {
        'float-slow': 'floatSlow 7s ease-in-out infinite',
        'fade-in-up': 'fadeInUp 0.65s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'shimmer-line': 'shimmerLine 3.5s linear infinite',
        'pulse-soft': 'pulseSoft 3s ease-in-out infinite',
        'marquee-slow': 'marqueeSlow 36s linear infinite',
      },
      keyframes: {
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmerLine: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' },
        },
        marqueeSlow: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
