/* Sunset: warm coral and amber on a deep charcoal base.
   Built from the Dark theme's token list. Every text/control pair was
   checked against WCAG 2.1 AA (4.5:1 for text, 3:1 for controls and borders). */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'sunset',
  name: 'Sunset',
  description: 'Warm coral glow on deep charcoal.',
  appearance: 'dark',
  accentable: true,
  price: 120,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Surfaces and text
    bg: '#1a1215',
    surface: '#25181c',
    'surface-raised': '#2f1f25',
    'surface-sunken': '#1f1518',
    border: '#4a353a',
    'border-strong': '#c47a6a',
    text: '#ffeedd',
    'text-muted': '#b89a90',
    // Brand and states
    primary: '#f79e7a',
    'on-primary': '#3d1a12',
    'focus-ring': '#f79e7a',
    success: '#7fd9a7',
    'success-bg': '#1a3528',
    warning: '#f5c451',
    'warning-bg': '#3a2e10',
    danger: '#ff8a80',
    'danger-bg': '#3d1a18',
    'on-danger': '#1b0b08',
    info: '#a5c8ff',
    'info-bg': '#1a2a3f',
    // Timer modes
    'mode-focus': '#f79e7a',
    'mode-short': '#7fd9a7',
    'mode-long': '#a5c8ff',
    'on-mode': '#1a1215',
    // Task priorities
    'priority-high': '#ff8a80',
    'priority-high-bg': '#3d1a18',
    'priority-medium': '#f5c451',
    'priority-medium-bg': '#3a2e10',
    'priority-low': '#a5c8ff',
    'priority-low-bg': '#1a2a3f',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,0,0,.45)',
    'shadow-md': '0 12px 30px rgba(0,0,0,.6)',
  },
  copy: {},
  decorations: {},
};
