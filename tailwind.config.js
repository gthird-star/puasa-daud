export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          bg: 'var(--bg-main)',
          surface: 'var(--surface)',
          border: 'var(--surface-border)',
          primary: 'var(--primary)',
          'primary-hover': 'var(--primary-hover)',
          text: 'var(--text-main)',
          muted: 'var(--text-muted)',
          terracotta: 'var(--accent-terracotta)',
          'terracotta-bg': 'var(--terracotta-bg)',
        }
      },
    },
  },
  plugins: [],
}

