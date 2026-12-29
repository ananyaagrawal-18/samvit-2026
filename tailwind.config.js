/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        void: '#040709',
        obsidian: '#060B0E',
        navy: '#071418',
        summit: {
          DEFAULT: '#00E5A3',
          soft: '#10D8A6',
          deep: '#063B31',
        },
        cyan: {
          electric: '#00E5FF',
        },
        blue: {
          neon: '#176BFF',
        },
        violet: {
          electric: '#8B5CF6',
        },
        ice: '#F5F7FF',
      },
      fontFamily: {
        display: ['"Space Grotesk"', '"Orbitron"', 'sans-serif'],
        orbitron: ['"Orbitron"', '"Space Grotesk"', 'sans-serif'],
        heading: ['"Space Grotesk"', '"Inter"', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        'glow-summit': '0 0 28px rgba(0, 229, 163, 0.35), 0 0 72px rgba(0, 229, 255, 0.14)',
        'glow-cyan': '0 0 28px rgba(0, 229, 255, 0.35), 0 0 80px rgba(0, 229, 255, 0.14)',
      },
    },
  },
  plugins: [],
};
