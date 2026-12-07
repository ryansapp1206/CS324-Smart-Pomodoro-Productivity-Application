/* Dracula: the famous dark theme with purple and pink accents.
   Popular community theme ported for our token system. */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'dracula',
  name: 'Dracula',
  description: 'Famous dark theme with purple and pink accents.',
  appearance: 'dark',
  accentable: true,
  price: 150,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Dracula palette
    bg: '#282a36',
    surface: '#44475a',
    'surface-raised': '#4d4f68',
    'surface-sunken': '#21222c',
    border: '#6272a4',
    'border-strong': '#bd93f9',
    text: '#f8f8f2',
    'text-muted': '#6272a4',
    // Brand and states
    primary: '#bd93f9',   // purple
    'on-primary': '#282a36',
    'focus-ring': '#bd93f9',
    success: '#50fa7b',   // green
    'success-bg': '#1a2a1a',
    warning: '#f1fa8c',   // yellow
    'warning-bg': '#2a2a1a',
    danger: '#ff5555',    // red
    'danger-bg': '#2a1a1a',
    'on-danger': '#ffffff',
    info: '#8be9fd',      // cyan
    'info-bg': '#1a2a2a',
    // Timer modes
    'mode-focus': '#bd93f9',
    'mode-short': '#50fa7b',
    'mode-long': '#8be9fd',
    'on-mode': '#282a36',
    // Task priorities
    'priority-high': '#ff5555',
    'priority-high-bg': '#2a1a1a',
    'priority-medium': '#f1fa8c',
    'priority-medium-bg': '#2a2a1a',
    'priority-low': '#8be9fd',
    'priority-low-bg': '#1a2a2a',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,0,0,.4)',
    'shadow-md': '0 12px 30px rgba(0,0,0,.55)',
  },
  copy: {},
  decorations: {},
};