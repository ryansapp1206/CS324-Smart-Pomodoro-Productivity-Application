/* Sigma Bass Drop sound pack: recorded audio, kept next to this file. */

export default {
  id: 'sigma-bass-drop',
  name: 'Sigma Bass Drop',
  description: 'One deep drop. No words needed.',
  price: 250,
  icon: 'volume', // from src/core/icons.js
  files: {
    sessionEnd: new URL('./sigma-tate.mp3', import.meta.url).href,
    setComplete: new URL('./sigma-knop.mp3', import.meta.url).href,
    achievement: new URL('./giga-chad-music.mp3', import.meta.url).href,
    default: new URL('./giga-chad-music.mp3', import.meta.url).href,
  },
  preview: ['sessionEnd', 'default'], // played one after the other
};
