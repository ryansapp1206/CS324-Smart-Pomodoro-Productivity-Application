/* MLG: black and neon green, with meme animations over the app.
   The .webp files are green screen clips made by others, with the green removed. */

import { SHARED_TOKENS } from '../../../shared.js';

const clip = (name) => new URL(`./${name}.webp`, import.meta.url).href;

const boom = (startAt = 0) => ({ src: clip('boom'), startAt, duration: 3000 });
const money = (startAt = 0) => ({ src: clip('money'), startAt, duration: 4000 });
const omg = (startAt) => ({ src: clip('omg'), startAt, duration: 3000, fit: 'tile' });
const ohhh = (startAt = 0) => ({ src: clip('ohhh'), startAt, duration: 2600 });

// The gun goes off 450 ms into the quickscope clip. The hitmarker in sounds/mlg/montage.mp3 is at the same moment.
const SHOT_AT = 450;

/** Four sessions in a row: everything at once, for as long as the sound lasts. Later clips are drawn on top. */
const montage = [
  money(600),
  money(3100),
  omg(4000),
  boom(SHOT_AT),
  ohhh(1200),
  { src: clip('quickscope'), duration: 2560 },
];

export default {
  id: 'mlg',
  name: 'MLG',
  description: 'Airhorns, hitmarkers and a full montage every 4 sessions. Has its own sounds. Warning: flashing lights.',
  appearance: 'dark',
  price: 420,

  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Surfaces and text
    bg: '#0a0d08',
    surface: '#12170f',
    'surface-raised': '#1a2115',
    'surface-sunken': '#0e120b',
    border: '#2c3a22',
    'border-strong': '#6b8258',
    text: '#f2ffe8',
    'text-muted': '#a9bd9b',
    // Brand and states
    primary: '#7dff2a',
    'on-primary': '#0b1a02',
    'focus-ring': '#ff8a1f',
    success: '#7dff2a',
    'success-bg': '#17300a',
    warning: '#ffc53d',
    'warning-bg': '#3a2c08',
    danger: '#ff8a80',
    'danger-bg': '#3d1a18',
    'on-danger': '#1b0b08',
    info: '#7cc8ff',
    'info-bg': '#10283a',
    // Timer modes: green, orange, blue
    'mode-focus': '#7dff2a',
    'mode-short': '#ff9d42',
    'mode-long': '#7cc8ff',
    'on-mode': '#0b1a02',
    // Task priorities
    'priority-high': '#ff8a80',
    'priority-high-bg': '#3d1a18',
    'priority-medium': '#ffc53d',
    'priority-medium-bg': '#3a2c08',
    'priority-low': '#7cc8ff',
    'priority-low-bg': '#10283a',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,0,0,.5)',
    'shadow-md': '0 12px 30px rgba(0,0,0,.6)',
  },

  copy: {
    'app.tagline': '360 no scope your to-do list.',
    'mode.sub.focus': 'Tryhard mode',
    'timer.notCounted': 'REKT. Session not counted.',
    'alert.focusDone': 'GET NOSCOPED!',
    'alert.focusDoneLong': 'QUAD FEED! Mom get the camera!',
    'alert.breakDone': 'Respawning…',
    'ach.toast': 'OHHHHH! {name}',
  },

  /** This theme's animations and sounds go together, so it overrides the equipped sound pack. */
  soundPack: 'mlg',

  /** Animations (src/app/effects.js). `shakeAt` shakes the app at those moments (ms). */
  effects: {
    sessionEnd: { clips: [boom()], shakeAt: [0] },
    setComplete: { clips: montage, shakeAt: [SHOT_AT] },
    achievement: { clips: [ohhh()] },
    purchase: { clips: [money()] },
  },
};
