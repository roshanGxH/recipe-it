/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#f9f7f3',
        surface: '#ffffff',
        surfaceMuted: '#f2ede3',
        secondary: '#1b2629',
        btnColor: '#9c702a',
        btnHover: '#825c20',
        btnLight: '#e5b769',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Lora"', 'Georgia', 'serif'],
      },
      boxShadow: {
        card: '0 2px 12px -2px rgba(27, 38, 41, 0.06), 0 1px 4px -1px rgba(27, 38, 41, 0.04)',
        'card-hover': '0 18px 35px -10px rgba(27, 38, 41, 0.14), 0 6px 14px -6px rgba(27, 38, 41, 0.08)',
        elevated: '0 24px 48px -12px rgba(27, 38, 41, 0.22)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.22s ease-out forwards',
        slideUp: 'slideUp 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        scaleIn: 'scaleIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
    },
  },
  plugins: [],
};
