/* Ocean Chime sound pack. Synthesized in the browser: no audio files. */

export default {
  id: 'ocean-chime',
  name: 'Ocean Chime',
  description: 'Soft rising tones, like a wave rolling in.',
  price: 100,
  icon: 'moon', // a name from src/core/icons.js
  events: ['sessionEnd', 'breakEnd'], // events this pack has its own sound for
  notes: (event) =>
    event === 'breakEnd'
      ? [{ frequency: 660, duration: 0.3, volume: 0.14 }]
      : [
          { frequency: 440, slideTo: 660, duration: 0.4, volume: 0.15 },
          { frequency: 660, slideTo: 880, startAt: 0.4, duration: 0.5, volume: 0.14 },
        ],
};
