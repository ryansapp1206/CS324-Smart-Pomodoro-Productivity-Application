/* Solarized Dark: the classic precision colorscheme for machines and people.
   Ethan Schoonover's Solarized palette, dark mode. Low contrast, easy on eyes. */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'solarized-dark',
  name: 'Solarized Dark',
  description: 'Precision dark palette with warm, low-contrast tones.',
  appearance: 'dark',
  accentable: true,
  price: 150,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Solarized Dark base palette
    bg: '#002b36',        // base03
    surface: '#073642',   // base02
    'surface-raised': '#0e4a5a',
    'surface-sunken': '#001e27',
    border: '#586e75',    // base01
    'border-strong': '#839496', // base0
    text: '#93a1a1',      // base1
    'text-muted': '#586e75', // base01
    // Brand and states (Solarized accents)
    primary: '#268bd2',   // blue
    'on-primary': '#002b36',
    'focus-ring': '#268bd2',
    success: '#859900',   // green
    'success-bg': '#0a1f0a',
    warning: '#b58900',   // yellow
    'warning-bg': '#1a1600',
    danger: '#dc322f',    // red
    'danger-bg': '#1a0a0a',
    'on-danger': '#ffffff',
    info: '#2aa198',      // cyan
    'info-bg': '#0a1f1f',
    // Timer modes
    'mode-focus': '#268bd2',
    'mode-short': '#859900',
    'mode-long': '#6c71c4', // violet
    'on-mode': '#002b36',
    // Task priorities
    'priority-high': '#dc322f',
    'priority-high-bg': '#1a0a0a',
    'priority-medium': '#b58900',
    'priority-medium-bg': '#1a1600',
    'priority-low': '#6c71c4',
    'priority-low-bg': '#0a0a1f',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,0,0,.4)',
    'shadow-md': '0 12px 30px rgba(0,0,0,.55)',
  },
  copy: {},
  decorations: {},
};