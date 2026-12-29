import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          // Noche profunda: sobre ella va la luz ambiental (index.css)
          base: '#07080d',
          // Superficies sólidas (campos, respaldo cuando no hay vidrio)
          card: '#141623',
          elevated: '#1c1f2e',
          // Separadores sobre vidrio
          border: '#ffffff17',
          // Borde de campos de formulario: contraste 3:1 sobre las tarjetas
          field: '#646b7a',
        },
        accent: {
          indigo: '#6366f1',
          cyan: '#22d3ee',
          green: '#10b981',
          red: '#f43f5e',
          yellow: '#f59e0b',
        },
        gray: {
          // Gris para texto terciario y placeholders: contraste ≥ 4.5:1 sobre los fondos de la app
          450: '#868e9c',
        },
      },
      fontFamily: {
        sans: ['"Inter Variable"', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Space Grotesk Variable"', '"Inter Variable"', 'system-ui', 'sans-serif'],
      },
      // Escala tipográfica (1,25 redondeada): 12/16 · 14/20 · 16/24 · 20/28 · 32/40 · 48/56.
      // Los primeros cuatro son text-xs, text-sm, text-base y text-xl de Tailwind.
      fontSize: {
        title: ['2rem', { lineHeight: '2.5rem' }],
        display: ['3rem', { lineHeight: '3.5rem' }],
      },
      spacing: {
        'safe-top': 'env(safe-area-inset-top, 0px)',
        'safe-bottom': 'env(safe-area-inset-bottom, 0px)',
      },
    },
  },
  plugins: [],
} satisfies Config
