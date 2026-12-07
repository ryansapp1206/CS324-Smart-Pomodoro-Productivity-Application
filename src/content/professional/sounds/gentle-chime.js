/* Gentle Chime sound pack. Soft, meditative tones.
   Synthesized in the browser: no audio files. */

const C4 = 262;
const D4 = 294;
const E4 = 330;
const F4 = 349;
const G4 = 392;
const A4 = 440;
const B4 = 494;
const C5 = 523;
const D5 = 587;
const E5 = 659;
const F5 = 698;
const G5 = 784;
const A5 = 880;
const C6 = 1047;
const E6 = 1319;
const G6 = 1568;

/** Notes for each sound event (see SOUND_EVENTS in src/audio/player.js). */
const SOUNDS = {
  sessionEnd: [
    { frequency: C5, duration: 0.8, wave: 'sine', volume: 0.25 },
    { frequency: E5, startAt: 0.3, duration: 0.8, wave: 'sine', volume: 0.2 },
    { frequency: G5, startAt: 0.6, duration: 1.0, wave: 'sine', volume: 0.15 },
  ],
  breakEnd: [
    { frequency: G4, duration: 0.6, wave: 'sine', volume: 0.25 },
    { frequency: B4, startAt: 0.2, duration: 0.6, wave: 'sine', volume: 0.2 },
    { frequency: D5, startAt: 0.4, duration: 0.8, wave: 'sine', volume: 0.15 },
  ],
  setComplete: [
    { frequency: C5, duration: 0.4, wave: 'sine', volume: 0.2 },
    { frequency: E5, startAt: 0.15, duration: 0.4, wave: 'sine', volume: 0.2 },
    { frequency: G5, startAt: 0.3, duration: 0.4, wave: 'sine', volume: 0.2 },
    { frequency: C6, startAt: 0.45, duration: 1.0, wave: 'sine', volume: 0.25 },
  ],
  achievement: [
    { frequency: G5, duration: 0.3, wave: 'sine', volume: 0.2 },
    { frequency: C6, startAt: 0.2, duration: 0.6, wave: 'sine', volume: 0.25 },
    { frequency: E6, startAt: 0.4, duration: 0.8, wave: 'sine', volume: 0.2 },
  ],
  smallWin: [
    { frequency: 1320, duration: 0.08, wave: 'sine', volume: 0.08 },
  ],
  stopEarly: [
    { frequency: 392, slideTo: 294, duration: 0.5, wave: 'triangle', volume: 0.15 },
  ],
};

export default {
  id: 'gentle-chime',
  name: 'Gentle Chime',
  description: 'Soft, meditative tones for calm focus.',
  price: 100,
  icon: 'music',
  events: Object.keys(SOUNDS),
  notes: (event) => SOUNDS[event] || SOUNDS.sessionEnd,
};