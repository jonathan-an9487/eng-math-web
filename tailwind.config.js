/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        m3: {
          surface: 'var(--m3-surface)',
          'surface-low': 'var(--m3-surface-low)',
          'surface-container': 'var(--m3-surface-container)',
          'surface-high': 'var(--m3-surface-high)',
          'surface-highest': 'var(--m3-surface-highest)',
          primary: 'var(--m3-primary)',
          'primary-hover': 'var(--m3-primary-hover)',
          'on-primary': 'var(--m3-on-primary)',
          'primary-container': 'var(--m3-primary-container)',
          'on-primary-container': 'var(--m3-on-primary-container)',
          'secondary-container': 'var(--m3-secondary-container)',
          'on-secondary-container': 'var(--m3-on-secondary-container)',
          'on-surface': 'var(--m3-on-surface)',
          'on-surface-variant': 'var(--m3-on-surface-variant)',
          muted: 'var(--m3-muted)',
          outline: 'var(--m3-outline)',
          'outline-variant': 'var(--m3-outline-variant)',
          error: 'var(--m3-error)',
          'error-container': 'var(--m3-error-container)',
          tertiary: 'var(--m3-tertiary)',
          'tertiary-container': 'var(--m3-tertiary-container)',
        },
      },
      fontFamily: {
        sans: ['"Inter"', '"Noto Sans TC"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        'm3-soft': '0 1px 3px rgba(29, 27, 32, 0.06), 0 1px 2px rgba(29, 27, 32, 0.04)',
        'm3-modal': '0 12px 40px rgba(29, 27, 32, 0.16), 0 0 0 1px var(--m3-outline-variant)',
      },
    },
  },
  plugins: [],
};
