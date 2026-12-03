/* Woodland sound pack. Earthy, natural tones for grounded focus.
   Synthesized in the browser: no audio files. */

const C3 = 131;
const D3 = 147;
const E3 = 165;
const F3 = 175;
const G3 = 196;
const A3 = 220;
const C4 = 262;
const D4 = 294;
const E4 = 330;
const F4 = 349;
const G4 = 392;

/** Notes for each sound event (see SOUND_EVENTS in src/audio/player.js). */
const SOUNDS = {
  sessionEnd: [
    { frequency: G3, duration: 0.6, wave: 'sine', volume: 0.25 },
    { frequency: C4, startAt: 0.2, duration: 0.6, wave: 'sine', volume: 0.2 },
    { frequency: E4, startAt: 0.4, duration: 0.8, wave: 'sine', volume: 0.15 },
  ],
  breakEnd: [
    { frequency: D4, duration: 0.5, wave: 'triangle', volume: 0.2 },
    { frequency: F4, startAt: 0.15, duration: 0.5, wave: 'triangle', volume: 0.15 },
    { frequency: A3, startAt: 0.3, duration: 0.7, wave: 'sine', volume: 0.15 },
  ],
  setComplete: [
    { frequency: C3, duration: 0.4, wave: 'sine', volume: 0.2 },
    { frequency: E3, startAt: 0.1, duration: 0.4, wave: 'sine', volume: 0.2 },
    { frequency: G3, startAt: 0.2, duration: 0.4, wave: 'sine', volume: 0.2 },
    { frequency: C4, startAt: 0.3, duration: 0.6, wave: 'sine', volume: 0.25 },
    { frequency: E4, startAt: 0.45, duration: 0.8, wave: 'sine', volume: 0.2 },
  ],
  achievement: [
    { frequency: G3, duration: 0.3, wave: 'sine', volume: 0.2 },
    { frequency: C4, startAt: 0.15, duration: 0.5, wave: 'sine', volume: 0.25 },
    { frequency: E4, startAt: 0.3, duration: 0.6, wave: 'sine', volume: 0.2 },
    { frequency: G4, startAt: 0.45, duration: 0.8, wave: 'sine', volume: 0.15 },
  ],
  smallWin: [
    { frequency: 587, duration: 0.08, wave: 'sine', volume: 0.08 },
  ],
  stopEarly: [
    { frequency: 220, slideTo: 165, duration: 0.5, wave: 'triangle', volume: 0.15 },
  ],
};

export default {
  id: 'woodland',
  name: 'Woodland',
  description: 'Earthy, natural tones for grounded focus.',
  price: 100,
  icon: 'tree',
  events: Object.keys(SOUNDS),
  notes: (event) => SOUNDS[event] || SOUNDS.sessionEnd,
};