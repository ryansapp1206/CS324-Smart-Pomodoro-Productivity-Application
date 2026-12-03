/* Coffee Shop sound pack. Warm, ambient tones reminiscent of a quiet cafe.
   Synthesized in the browser: no audio files. */

const C3 = 131;
const D3 = 147;
const E3 = 165;
const G3 = 196;
const A3 = 220;
const C4 = 262;
const D4 = 294;
const E4 = 330;
const F4 = 349;
const G4 = 392;
const A4 = 440;
const C5 = 523;
const E5 = 659;
const G5 = 784;

/** Notes for each sound event (see SOUND_EVENTS in src/audio/player.js). */
const SOUNDS = {
  sessionEnd: [
    { frequency: G4, duration: 0.5, wave: 'sine', volume: 0.3 },
    { frequency: E4, startAt: 0.2, duration: 0.5, wave: 'sine', volume: 0.25 },
    { frequency: C4, startAt: 0.4, duration: 0.8, wave: 'sine', volume: 0.2 },
  ],
  breakEnd: [
    { frequency: A4, duration: 0.4, wave: 'sine', volume: 0.25 },
    { frequency: F4, startAt: 0.15, duration: 0.4, wave: 'sine', volume: 0.2 },
    { frequency: D4, startAt: 0.3, duration: 0.6, wave: 'sine', volume: 0.15 },
  ],
  setComplete: [
    { frequency: C4, duration: 0.3, wave: 'sine', volume: 0.2 },
    { frequency: E4, startAt: 0.1, duration: 0.3, wave: 'sine', volume: 0.2 },
    { frequency: G4, startAt: 0.2, duration: 0.3, wave: 'sine', volume: 0.2 },
    { frequency: C5, startAt: 0.3, duration: 0.6, wave: 'sine', volume: 0.25 },
    { frequency: E5, startAt: 0.45, duration: 0.8, wave: 'sine', volume: 0.2 },
  ],
  achievement: [
    { frequency: G4, duration: 0.25, wave: 'sine', volume: 0.25 },
    { frequency: C5, startAt: 0.15, duration: 0.4, wave: 'sine', volume: 0.25 },
    { frequency: E5, startAt: 0.3, duration: 0.5, wave: 'sine', volume: 0.2 },
    { frequency: G5, startAt: 0.45, duration: 0.7, wave: 'sine', volume: 0.15 },
  ],
  smallWin: [
    { frequency: 880, duration: 0.06, wave: 'sine', volume: 0.08 },
  ],
  stopEarly: [
    { frequency: 294, slideTo: 220, duration: 0.4, wave: 'triangle', volume: 0.15 },
  ],
};

export default {
  id: 'coffee-shop',
  name: 'Coffee Shop',
  description: 'Warm ambient tones like a quiet cafe.',
  price: 100,
  icon: 'coffee',
  events: Object.keys(SOUNDS),
  notes: (event) => SOUNDS[event] || SOUNDS.sessionEnd,
};