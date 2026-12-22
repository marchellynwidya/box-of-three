import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: { ink: '#2F4232', moss: '#40573F', terra: '#B9674A', sand: '#E3B373', paper: '#F5EAD6', card: '#FFFBF2' },
      fontFamily: { display: ['var(--font-head)', 'sans-serif'], body: ['var(--font-body)', 'sans-serif'], hand: ['var(--font-hand)', 'cursive'] },
      boxShadow: { soft: '0 2px 4px rgba(47,66,50,.14), 0 16px 30px -18px rgba(47,66,50,.55)' },
    },
  },
  plugins: [],
};
export default config;
