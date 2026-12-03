/* Monokai: the classic Sublime Text / TextMate theme.
   Warm dark background with vibrant, distinctive accents. */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'monokai',
  name: 'Monokai',
  description: 'Classic editor theme with vibrant, warm accents.',
  appearance: 'dark',
  accentable: true,
  price: 150,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Monokai palette
    bg: '#272822',
    surface: '#3e3d32',
    'surface-raised': '#49483e',
    'surface-sunken': '#1e1f1c',
    border: '#75715e',
    'border-strong': '#a6e22e',
    text: '#f8f8f2',
    'text-muted': '#75715e',
    // Brand and states
    primary: '#a6e22e',   // green
    'on-primary': '#272822',
    'focus-ring': '#a6e22e',
    success: '#a6e22e',
    'success-bg': '#1a2a1a',
    warning: '#e6db74',   // yellow
    'warning-bg': '#2a2a1a',
    danger: '#f92672',    // pink/red
    'danger-bg': '#2a1a1a',
    'on-danger': '#ffffff',
    info: '#66d9ef',      // cyan
    'info-bg': '#1a2a2a',
    // Timer modes
    'mode-focus': '#a6e22e',
    'mode-short': '#66d9ef',
    'mode-long': '#ae81ff', // purple
    'on-mode': '#272822',
    // Task priorities
    'priority-high': '#f92672',
    'priority-high-bg': '#2a1a1a',
    'priority-medium': '#e6db74',
    'priority-medium-bg': '#2a2a1a',
    'priority-low': '#ae81ff',
    'priority-low-bg': '#1a1a2a',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,0,0,.4)',
    'shadow-md': '0 12px 30px rgba(0,0,0,.55)',
  },
  copy: {},
  decorations: {},
};