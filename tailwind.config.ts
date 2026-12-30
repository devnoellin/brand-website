import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{vue,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#131210',
        charcoal: '#1C1A17',
        umber: '#26231E',
        sand: '#E4ECE6',
        linen: '#EDF2EE',
        ivory: '#F2EDE4',
        stone: '#8B9A91',
        ink: '#1A1815',
        inkMuted: '#4E5D55',
        bronze: '#4C6B5C',
        bronzeLight: '#7E9E8E',
        moss: '#4F6354',
        celadon: '#DCE6DF',
        celadonSoft: '#E6EFE9',
        celadonMist: '#EDF2EE',
        pineInk: '#1E2D27',
        pineSurface: '#1E2B26',
        pineDeep: '#16211D',
        danger: '#8C3B38',
      },
      fontFamily: {
        display: ['"Outfit"', '"Noto Sans TC"', 'system-ui', 'sans-serif'],
        serif: ['"Outfit"', '"Shippori Mincho"', '"Noto Serif TC"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', '"Noto Sans TC"', 'system-ui', 'sans-serif'],
        tech: ['"Michroma"', '"Plus Jakarta Sans"', '"Noto Sans TC"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.76, 0, 0.24, 1)',
        'editorial-out': 'cubic-bezier(0.25, 1, 0.5, 1)',
      },
    },
  },
  plugins: [],
} satisfies Config
