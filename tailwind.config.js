/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ブランド: 紺×紫（navy #2d1b4e / purple #6d4ef0）を明るいUI向けに整えたスケール
        brand: {
          50: '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#6d4ef0',
          600: '#5b34e0',
          700: '#4c25c4',
          800: '#3a1d96',
          900: '#2d1b4e',
        },
        ink: {
          DEFAULT: '#2d1b4e',
          soft: '#5b5470',
          muted: '#8b8499',
        },
        canvas: '#faf9ff',
      },
      fontFamily: {
        sans: ['"Noto Sans JP"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Zen Kaku Gothic New"', '"Noto Sans JP"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
      maxWidth: {
        content: '64rem',
      },
    },
  },
  plugins: [],
}
