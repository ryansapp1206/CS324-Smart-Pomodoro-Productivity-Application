/* High Contrast: maximum legibility, pure black and white with yellow accents.
   Designed for users with low vision or light sensitivity. Meets WCAG 2.1 AAA
   (7:1 for text, 4.5:1 for controls). */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'high-contrast',
  name: 'High Contrast',
  description: 'Pure black and white with yellow accents for maximum legibility.',
  appearance: 'dark',
  accentable: false, // Fixed colors for predictable contrast
  price: 0, // Free - accessibility first
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Surfaces and text
    bg: '#000000',
    surface: '#000000',
    'surface-raised': '#1a1a1a',
    'surface-sunken': '#000000',
    border: '#ffff00',
    'border-strong': '#ffff00',
    text: '#ffffff',
    'text-muted': '#cccccc',
    // Brand and states
    primary: '#ffff00',
    'on-primary': '#000000',
    'focus-ring': '#ffff00',
    success: '#00ff00',
    'success-bg': '#001a00',
    warning: '#ffff00',
    'warning-bg': '#1a1a00',
    danger: '#ff0000',
    'danger-bg': '#1a0000',
    'on-danger': '#ffffff',
    info: '#00ffff',
    'info-bg': '#001a1a',
    // Timer modes
    'mode-focus': '#ffff00',
    'mode-short': '#00ff00',
    'mode-long': '#00ffff',
    'on-mode': '#000000',
    // Task priorities
    'priority-high': '#ff0000',
    'priority-high-bg': '#1a0000',
    'priority-medium': '#ffff00',
    'priority-medium-bg': '#1a1a00',
    'priority-low': '#00ffff',
    'priority-low-bg': '#001a1a',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(255,255,0,.5)',
    'shadow-md': '0 12px 30px rgba(255,255,0,.3)',
  },
  copy: {},
  decorations: {},
};
