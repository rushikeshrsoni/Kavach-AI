/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0B0D',
        graphite: '#141417',
        'graphite-elevated': '#1A1A1F',
        hairline: '#26262A',
        'hairline-hover': '#3A3A40',
        'ink-primary': '#FAFAFA',
        'ink-muted': '#A1A1AA',
        'ink-subtle': '#71717A',
        'cta-surface': '#F4F4F5',
        'cta-hover': '#FFFFFF',
        champagne: '#C8A96E',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Noto Sans Devanagari"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Noto Sans Devanagari"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
    },
  },
  plugins: [],
};
