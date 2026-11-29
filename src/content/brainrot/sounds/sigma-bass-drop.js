/* Sigma Bass Drop sound pack. Synthesized in the browser: no audio files. */

export default {
  id: 'sigma-bass-drop',
  name: 'Sigma Bass Drop',
  description: 'One deep drop. No words needed.',
  price: 250,
  icon: 'volume', // from src/core/icons.js
  /** Notes to play. `event` is 'sessionEnd' or 'breakEnd'. See src/audio/player.js for the note format. */
  files: {
    sessionEnd: new URL('.sigma-tate.mp3', import.meta.url).href,
    setComplete: new URL('./sigma-knop.mp3', import.meta.url).href,
    achievement: new URL('./gigachad-music.mp3', import.meta.url).href,
    default: new URL('./gigachad-music.mp3', import.meta.url).href,
  },
  preview: ['sessionEnd', 'default'], // played one after the other
};
