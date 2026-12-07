/* Nord: arctic, north-bluish color palette inspired by the popular Nord theme.
   Cool blues with subtle frost accents. Dark appearance. */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'nord',
  name: 'Nord',
  description: 'Arctic blues with frost accents.',
  appearance: 'dark',
  accentable: true,
  price: 150,
  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Surfaces and text (Nord palette: polar night + snow storm)
    bg: '#2e3440',           // nord0
    surface: '#3b4252',      // nord1
    'surface-raised': '#434c5e', // nord2
    'surface-sunken': '#2e3440',
    border: '#4c566a',       // nord3
    'border-strong': '#5e81ac', // nord9
    text: '#d8dee9',         // nord4
    'text-muted': '#81a1c1', // nord8
    // Brand and states (Nord accents)
    primary: '#88c0d0',      // nord7 (frost)
    'on-primary': '#2e3440',
    'focus-ring': '#88c0d0',
    success: '#a3be8c',      // nord14 (green)
    'success-bg': '#1e2a1e',
    warning: '#ebcb8b',      // nord13 (yellow)
    'warning-bg': '#2a241a',
    danger: '#bf616a',       // nord11 (red)
    'danger-bg': '#2a1e1e',
    'on-danger': '#ffffff',
    info: '#81a1c1',         // nord9 (blue)
    'info-bg': '#1a1e2a',
    // Timer modes
    'mode-focus': '#88c0d0',
    'mode-short': '#a3be8c',
    'mode-long': '#81a1c1',
    'on-mode': '#2e3440',
    // Task priorities
    'priority-high': '#bf616a',
    'priority-high-bg': '#2a1e1e',
    'priority-medium': '#ebcb8b',
    'priority-medium-bg': '#2a241a',
    'priority-low': '#81a1c1',
    'priority-low-bg': '#1a1e2a',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,0,0,.4)',
    'shadow-md': '0 12px 30px rgba(0,0,0,.55)',
  },
  copy: {},
  decorations: {},
};