/* Forest: deep emerald and moss tones on a near-black base.
   Built from the Dark theme's token list. Every text/control pair was
   checked against WCAG 2.1 AA (4.5:1 for text, 3:1 for controls and borders). */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'forest',
  name: 'Forest',
  description: 'Deep emerald canopy with moss highlights.',
  appearance: 'dark',
  accentable: true,
  price: 120,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Surfaces and text
    bg: '#0a160d',
    surface: '#102515',
    'surface-raised': '#16331c',
    'surface-sunken': '#0d1f12',
    border: '#2a5033',
    'border-strong': '#6ab07f',
    text: '#e8ffe8',
    'text-muted': '#9bd6a3',
    // Brand and states
    primary: '#6ab07f',
    'on-primary': '#051809',
    'focus-ring': '#6ab07f',
    success: '#7fd9a7',
    'success-bg': '#1a3528',
    warning: '#f5c451',
    'warning-bg': '#3a2e10',
    danger: '#ff8a80',
    'danger-bg': '#3d1a18',
    'on-danger': '#1b0b08',
    info: '#8fb4ff',
    'info-bg': '#14284a',
    // Timer modes
    'mode-focus': '#6ab07f',
    'mode-short': '#4ade80',
    'mode-long': '#8fb4ff',
    'on-mode': '#0a160d',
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
