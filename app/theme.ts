import { definePreset } from '@primeuix/themes'
import Aura from '@primeuix/themes/aura'

/** Aura com a escala de verdes da loja. */
export const Verde = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#eefbf3', 100: '#d6f5e2', 200: '#b3ebca', 300: '#8fe3b0', 400: '#4fc583', 500: '#1f9d62',
      600: '#0b7a4b', 700: '#0a633e', 800: '#084f33', 900: '#06402b', 950: '#032618',
    },
    focusRing: { width: '3px', style: 'solid', color: '#1f9d62', offset: '2px' },
    colorScheme: {
      light: {
        primary: { color: '{primary.600}', inverseColor: '#ffffff', hoverColor: '{primary.700}', activeColor: '{primary.800}' },
        surface: {
          0: '#ffffff', 50: '#f5faf7', 100: '#eaf3ee', 200: '#d8e6de', 300: '#bcd0c5', 400: '#8ea99b',
          500: '#668475', 600: '#4b685a', 700: '#365145', 800: '#1f3a2f', 900: '#0f281e', 950: '#07190f',
        },
      },
    },
  },
})
