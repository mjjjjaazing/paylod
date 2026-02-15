import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#12121A',
          light: '#1A1A2E',
        },
        accent: {
          DEFAULT: '#00F0FF',
          glow: 'rgba(0, 240, 255, 0.15)',
          secondary: '#FF003C',
          tertiary: '#BF00FF',
        },
        neon: {
          green: '#39FF14',
        },
      },
      fontFamily: {
        sans: ['var(--font-geist-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-geist-mono)', 'monospace'],
      },
      fontSize: {
        hero: 'clamp(3rem, 8vw, 7rem)',
        section: 'clamp(2rem, 4vw, 3.5rem)',
      },
      borderRadius: {
        card: '16px',
        button: '12px',
        micro: '8px',
      },
      maxWidth: {
        content: '1280px',
      },
      animation: {
        'shimmer': 'shimmer 3s ease-in-out infinite',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'neon-pulse': 'neon-pulse 2s ease-in-out infinite',
        'blink': 'blink 1s step-end infinite',
      },
      keyframes: {
        shimmer: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'pulse-glow': {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '1' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        'neon-pulse': {
          '0%, 100%': {
            boxShadow: '0 0 5px rgba(0, 240, 255, 0.2), 0 0 10px rgba(0, 240, 255, 0.1)',
          },
          '50%': {
            boxShadow: '0 0 10px rgba(0, 240, 255, 0.4), 0 0 20px rgba(0, 240, 255, 0.2), 0 0 30px rgba(0, 240, 255, 0.1)',
          },
        },
      },
    },
  },
  plugins: [],
};
export default config;
