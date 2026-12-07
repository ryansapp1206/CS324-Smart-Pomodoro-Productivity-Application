/* MLG sound pack: recorded audio in ./mlg/. Made to go with the MLG theme.
     sessionEnd:  airhorn
     setComplete: hitmarker, OHHHHH and dubstep in one clip. The hitmarker is
                  timed to the shot in the theme's setComplete animation
     breakEnd:    one Intervention shot
     achievement: OHHHHH
     click:       a hitmarker on every button
   The womp was made for this app. The other sounds are meme clips made by others. */

const file = (name) => new URL(`./mlg/${name}.mp3`, import.meta.url).href;

export default {
  id: 'mlg',
  name: 'MLG',
  description: 'Quickscopes, airhorns and hitmarkers. Mom get the camera.',
  price: 360,
  icon: 'target', // from src/core/icons.js
  files: {
    sessionEnd: file('airhorn'),
    setComplete: file('montage'),
    achievement: file('ohhh'),
    stopEarly: file('womp'),
    breakEnd: file('intervention'),
    click: file('hitmarker'),
    default: file('hitmarker'), // small wins
  },
  // An achievement that unlocks as a session ends doesn't cut off the airhorn.
  priorities: { achievement: 1 },
  preview: ['sessionEnd', 'breakEnd'],
};
