const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { page: token('page'), ink: token('ink'), muted: token('muted'), line: token('line'), signal: token('signal'), alert: token('alert') },
      fontFamily: { sans: ["'Bricolage Grotesque Variable'", 'system-ui', 'sans-serif'] },
      borderRadius: { DEFAULT: '4px' },
    },
  },
  plugins: [],
};
