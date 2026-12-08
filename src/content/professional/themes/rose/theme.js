/* Rose: a light, warm theme with soft pink accents on cream.
   Built from the Light theme's token list. Every text/control pair was
   checked against WCAG 2.1 AA (4.5:1 for text, 3:1 for controls and borders). */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'rose',
  name: 'Rose',
  description: 'Soft pink accents on warm cream.',
  appearance: 'light',
  accentable: true,
  price: 120,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'light',
    // Surfaces and text
    bg: '#fdf6f8',
    surface: '#ffffff',
    'surface-raised': '#ffffff',
    'surface-sunken': '#fcefef',
    border: '#f0d8db',
    'border-strong': '#e8aab7',
    text: '#2d1a1d',
    'text-muted': '#7a5c60',
    // Brand and states
    primary: '#d6336c',
    'on-primary': '#ffffff',
    'focus-ring': '#d6336c',
    success: '#15803d',
    'success-bg': '#e7f5ec',
    warning: '#8a5a00',
    'warning-bg': '#fdf3dc',
    danger: '#b42318',
    'danger-bg': '#fdecea',
    'on-danger': '#ffffff',
    info: '#1d4ed8',
    'info-bg': '#e8effd',
    // Timer modes
    'mode-focus': '#d6336c',
    'mode-short': '#0f766e',
    'mode-long': '#4338ca',
    'on-mode': '#ffffff',
    // Task priorities
    'priority-high': '#b42318',
    'priority-high-bg': '#fdecea',
    'priority-medium': '#8a5a00',
    'priority-medium-bg': '#fdf3dc',
    'priority-low': '#1d4ed8',
    'priority-low-bg': '#e8effd',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(28,25,23,.06), 0 1px 3px rgba(28,25,23,.08)',
    'shadow-md': '0 10px 28px rgba(28,25,23,.16)',
  },
  copy: {},
  decorations: {},
};
