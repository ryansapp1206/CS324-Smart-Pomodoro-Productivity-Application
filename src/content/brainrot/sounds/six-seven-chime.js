/* 6-7 Chime sound pack. Synthesized in the browser: no audio files. */

export default {
  id: 'six-seven-chime',
  name: '6-7 Chime',
  description: 'Six… seven. Two notes, endless aura.',
  price: 150,
  icon: 'music', // from src/core/icons.js
  /** Notes to play. `event` is 'sessionEnd' or 'breakEnd'. See src/audio/player.js for the note format. */
  files: {
    sessionEnd: new URL('./67-regular.mp3', import.meta.url).href,
    default: new URL('./67-russian.mp3', import.meta.url).href, // every other event
  },
  preview: ['sessionEnd', 'default'], // what the Shop's preview button plays

};
