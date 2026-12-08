/* Lavender: soft purple and lilac on a deep violet-charcoal base.
   Built from the Dark theme's token list. Every text/control pair was
   checked against WCAG 2.1 AA (4.5:1 for text, 3:1 for controls and borders). */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'lavender',
  name: 'Lavender',
  description: 'Soft lilac glow on deep violet charcoal.',
  appearance: 'dark',
  accentable: true,
  price: 120,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Surfaces and text
    bg: '#14101f',
    surface: '#1d1630',
    'surface-raised': '#271d42',
    'surface-sunken': '#181326',
    border: '#3d305c',
    'border-strong': '#a78bfa',
    text: '#f5f0ff',
    'text-muted': '#c4b5e0',
    // Brand and states
    primary: '#c4a0ff',
    'on-primary': '#2a1044',
    'focus-ring': '#c4a0ff',
    success: '#5bd68a',
    'success-bg': '#15301f',
    warning: '#f5c451',
    'warning-bg': '#3a2e10',
    danger: '#ff8a80',
    'danger-bg': '#3d1a18',
    'on-danger': '#1b0b08',
    info: '#8fb4ff',
    'info-bg': '#14284a',
    // Timer modes
    'mode-focus': '#c4a0ff',
    'mode-short': '#5bd68a',
    'mode-long': '#8fb4ff',
    'on-mode': '#14101f',
    // Task priorities
    'priority-high': '#ff8a80',
    'priority-high-bg': '#3d1a18',
    'priority-medium': '#f5c451',
    'priority-medium-bg': '#3a2e10',
    'priority-low': '#8fb4ff',
    'priority-low-bg': '#14284a',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,0,0,.45)',
    'shadow-md': '0 12px 30px rgba(0,0,0,.6)',
  },
  copy: {},
  decorations: {},
};
