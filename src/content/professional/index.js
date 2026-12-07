/* =====================================================================
   PROFESSIONAL ECOSYSTEM (the default)
   What every visitor sees first: plain wording, a clean look and its own
   shop. Everything listed here appears in Settings and the Shop while
   professional mode is on; nothing from ../brainrot/ does.

   To add an item: create the file in themes/, sounds/ or avatars/ and add
   it to the matching list below. The format is in ../README.md.
   ===================================================================== */

import light from './themes/light/theme.js';
import dark from './themes/dark/theme.js';
import ocean from './themes/ocean/theme.js';
import sunset from './themes/sunset/theme.js';
import forest from './themes/forest/theme.js';
import lavender from './themes/lavender/theme.js';
import rose from './themes/rose/theme.js';
import highContrast from './themes/high-contrast/theme.js';
import nord from './themes/nord/theme.js';
import solarizedLight from './themes/solarized-light/theme.js';
import solarizedDark from './themes/solarized-dark/theme.js';
import dracula from './themes/dracula/theme.js';
import monokai from './themes/monokai/theme.js';
import classicBeep from './sounds/classic-beep.js';
import oceanChime from './sounds/ocean-chime.js';
import gentleChime from './sounds/gentle-chime.js';
import coffeeShop from './sounds/coffee-shop.js';
import woodland from './sounds/woodland.js';
import anchor from './avatars/anchor.js';
import compass from './avatars/compass.js';
import leaf from './avatars/leaf.js';
import moon from './avatars/moon.js';
import book from './avatars/book.js';
import gear from './avatars/gear.js';

export default {
  id: 'professional',

  /** The shared currency's name in this ecosystem. The balance itself is shared. */
  currency: { name: 'points', title: 'Points' },

  /** Text overrides for src/core/copy.js. Empty: the base text is already professional. */
  copy: {},

  /** Equipped when nothing else is, and always owned. */
  defaults: { theme: 'dark', soundPack: 'classic-beep', avatar: 'initials' },

  /** Shown in this order in Settings and the Shop. */
  themes: [
    light, dark, ocean, sunset, forest, lavender, rose,
    highContrast, nord, solarizedLight, solarizedDark, dracula, monokai
  ],
  sounds: [classicBeep, oceanChime, gentleChime, coffeeShop, woodland],
  avatars: [anchor, compass, leaf, moon, book, gear],
};