/* Solarized Light: the classic precision colorscheme for machines and people.
   Ethan Schoonover's Solarized palette, light mode. Low contrast, easy on eyes. */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'solarized-light',
  name: 'Solarized Light',
  description: 'Precision light palette with warm, low-contrast tones.',
  appearance: 'light',
  accentable: true,
  price: 150,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'light',
    // Solarized Light base palette
    bg: '#fdf6e3',        // base3
    surface: '#eee8d5',   // base2
    'surface-raised': '#fdf6e3',
    'surface-sunken': '#e3dbc8',
    border: '#93a1a1',    // base1
    'border-strong': '#657b83', // base00
    text: '#586e75',      // base01
    'text-muted': '#839496', // base0
    // Brand and states (Solarized accents)
    primary: '#268bd2',   // blue
    'on-primary': '#fdf6e3',
    'focus-ring': '#268bd2',
    success: '#859900',   // green
    'success-bg': '#e8f5e9',
    warning: '#b58900',   // yellow
    'warning-bg': '#fdf6e3',
    danger: '#dc322f',    // red
    'danger-bg': '#fdecea',
    'on-danger': '#ffffff',
    info: '#2aa198',      // cyan
    'info-bg': '#e0f2f1',
    // Timer modes
    'mode-focus': '#268bd2',
    'mode-short': '#859900',
    'mode-long': '#6c71c4', // violet
    'on-mode': '#fdf6e3',
    // Task priorities
    'priority-high': '#dc322f',
    'priority-high-bg': '#fdecea',
    'priority-medium': '#b58900',
    'priority-medium-bg': '#fdf6e3',
    'priority-low': '#6c71c4',
    'priority-low-bg': '#eceff4',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,43,54,.06), 0 1px 3px rgba(0,43,54,.08)',
    'shadow-md': '0 10px 28px rgba(0,43,54,.16)',
  },
  copy: {},
  decorations: {},
};