/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        romantic: {
          cream: '#FFEDA8',
          pink: '#FC89AC',
          mint: '#9FE2BF',
          creamDark: '#F5E090',
          pinkDark: '#F07095',
          mintDark: '#8AD4AA',
          text: '#2D2D2D',
          textLight: '#6B6B6B',
        },
        // Semantic aliases
        primary: '#FC89AC',
        secondary: '#FFEDA8',
        accent: '#9FE2BF',
        background: '#FFFDF5',
        'romantic-background': '#FFFDF5',
        surface: '#FFFFFF',
        text: '#2D2D2D',
        textLight: '#6B6B6B',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        handwriting: ['"Dancing Script"', 'cursive'],
      },
      animation: {
        'fade-in': 'fadeIn 0.6s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'slide-down': 'slideDown 0.5s ease-out forwards',
        'scale-in': 'scaleIn 0.3s ease-out forwards',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'heartbeat': 'heartbeat 1.5s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'rotate-slow': 'rotateSlow 20s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.8', transform: 'scale(1.02)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        heartbeat: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        rotateSlow: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(252, 137, 172, 0.15), 0 2px 8px -2px rgba(252, 137, 172, 0.1)',
        'glow': '0 0 30px -5px rgba(252, 137, 172, 0.4), 0 0 60px -10px rgba(159, 226, 191, 0.3)',
        'glow-pink': '0 0 20px -2px rgba(252, 137, 172, 0.5)',
        'glow-mint': '0 0 20px -2px rgba(159, 226, 191, 0.5)',
        'inner-glow': 'inset 0 2px 10px rgba(252, 137, 172, 0.1)',
      },
      backgroundImage: {
        'gradient-romantic': 'linear-gradient(135deg, #FFEDA8 0%, #FC89AC 50%, #9FE2BF 100%)',
        'gradient-cream-pink': 'linear-gradient(135deg, #FFEDA8 0%, #FC89AC 100%)',
        'gradient-pink-mint': 'linear-gradient(135deg, #FC89AC 0%, #9FE2BF 100%)',
        'gradient-mint-cream': 'linear-gradient(135deg, #9FE2BF 0%, #FFEDA8 100%)',
        'shimmer-gradient': 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
      },
    },
  },
  plugins: [],
}