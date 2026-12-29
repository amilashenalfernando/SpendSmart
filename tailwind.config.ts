import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        midnight: {
          950: '#060712',
          900: '#0C0D1E',
          850: '#111226',
          800: '#161730',
          700: '#1F2145',
          600: '#2C2E5D',
        },
        bloom: {
          50: '#FAF8FF',
          100: '#F4F1FE',
          200: '#ECE7FD',
          300: '#DDD5FC',
          400: '#BCA8FA',
          500: '#946CF7',
          600: '#7C4AF4',
          700: '#6733DE',
          800: '#5426B8',
          900: '#431F93',
        },
        primary: {
          50: '#FAF8FF',
          100: '#F4F1FE',
          200: '#ECE7FD',
          300: '#DDD5FC',
          400: '#BCA8FA',
          500: '#7C4AF4',
          600: '#6E3BF0',
          700: '#5F2DE0',
          800: '#4F23BD',
          900: '#3F1C97',
          950: '#1F0B52',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
        '4xl': '2.25rem',
      },
      boxShadow: {
        'bloom': '0 20px 40px -15px rgba(124, 74, 244, 0.12)',
        'bloom-lg': '0 25px 60px -15px rgba(124, 74, 244, 0.20)',
        'midnight': '0 25px 50px -12px rgba(12, 13, 30, 0.35)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.06)',
      },
      spacing: {
        '13': '3.25rem',
      }
    },
  },
  plugins: [],
};
export default config;
