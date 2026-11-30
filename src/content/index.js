/* =====================================================================
   CONTENT ECOSYSTEMS
   The app has two separate sets of content, each with its own themes,
   sound packs, profile pictures, wording and currency name:
     professional/   the default, what every visitor sees
     brainrot/       the hidden one (settings.mode = 'brainrot')
   Only the currency balance is shared between them. The active
   ecosystem is chosen in src/core/theme-engine.js (setMode).
   ===================================================================== */

import professional from './professional/index.js';
import brainrot from './brainrot/index.js';

// Registry of ecosystems by id; settings.mode picks one.
export const ECOSYSTEMS = { professional, brainrot };
export const DEFAULT_MODE = 'professional';

// The ecosystem for `mode`, or the professional one for an unknown or missing mode.
export function getEcosystem(mode) {
  return ECOSYSTEMS[mode] || ECOSYSTEMS[DEFAULT_MODE];
}

/** Every theme from every ecosystem, by id. */
// Theme ids are unique across ecosystems, so one flat lookup works for both
// (the theme engine uses it to find any theme by id).
export const ALL_THEMES = Object.fromEntries(
  Object.values(ECOSYSTEMS).flatMap((ecosystem) => ecosystem.themes.map((theme) => [theme.id, theme]))
);
