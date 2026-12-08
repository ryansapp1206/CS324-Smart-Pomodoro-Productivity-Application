/* =====================================================================
   SHOP CATALOG
   Turns the ACTIVE ecosystem's content (src/content/<mode>/) into shop
   items, and answers "does this account own it?" and "what's equipped?".
   Purchases are saved as { itemId: '<kind>:<id>', price, purchasedAt }.
   Ids are unique across ecosystems, so one purchases list serves both.
   ===================================================================== */

import { activeEcosystem } from '../core/theme-engine.js';
import { getEcosystem } from '../content/index.js';

export const SHOP_KINDS = ['theme', 'sound', 'avatar'];
// Colors shown as the theme's preview dots in the shop when a theme doesn't define its own swatch.
const THEME_SWATCH_TOKENS = ['bg', 'surface', 'mode-focus', 'mode-short', 'mode-long'];

/** Each kind of item and the setting that records which one is equipped. */
export const SETTING_FOR_KIND = { theme: 'theme', sound: 'soundPack', avatar: 'avatar' };

/** The built-in "no picture" option, offered in every ecosystem. */
export const INITIALS_AVATAR = {
  id: 'initials',
  name: 'Initials',
  description: 'Your initials.',
  price: 0,
  icon: '',
  color: '',
};

// Preview colors for a theme: its own `swatch` list, or the colors of THEME_SWATCH_TOKENS.
function themeSwatch(theme) {
  return theme.swatch || THEME_SWATCH_TOKENS.map((token) => theme.tokens[token]);
}

/** All items of one kind in the active ecosystem, in one shape for the Shop screen. */
export function shopItems(kind) {
  const ecosystem = activeEcosystem();
  if (kind === 'sound') return ecosystem.sounds.map((pack) => ({ ...pack, kind }));
  if (kind === 'avatar') return [INITIALS_AVATAR, ...ecosystem.avatars].map((avatar) => ({ ...avatar, kind }));
  return ecosystem.themes.map((theme) => ({
    kind: 'theme',
    id: theme.id,
    name: theme.name,
    description: theme.description,
    price: theme.price || 0,
    swatch: themeSwatch(theme),
    comingSoon: Boolean(theme.comingSoon),
  }));
}

// One item of the active ecosystem by kind and id (undefined if it isn't in this ecosystem).
export function findShopItem(kind, id) {
  return shopItems(kind).find((item) => item.id === id);
}

// The id a purchase is saved under, e.g. 'theme:dark'.
export function itemKey(kind, id) {
  return `${kind}:${id}`;
}

/** True when the item is free, is the ecosystem's default, or is in the purchases list. */
export function ownsItem(purchases, kind, id) {
  const item = findShopItem(kind, id);
  if (!item) return false;
  if (!item.price || activeEcosystem().defaults[SETTING_FOR_KIND[kind]] === id) return true;
  return (purchases || []).some((purchase) => purchase.itemId === itemKey(kind, id));
}

/**
 * True for accounts that had Brainrot mode on, or bought something in it,
 * before it had to be unlocked. They keep access (src/app/account.js).
 */
export function usedBrainrotBefore(settings, purchases) {
  if (settings.mode === 'brainrot') return true;
  const { themes, sounds, avatars } = getEcosystem('brainrot');
  const keys = new Set(
    Object.entries({ theme: themes, sound: sounds, avatar: avatars }).flatMap(([kind, items]) => items.map((item) => itemKey(kind, item.id)))
  );
  return purchases.some((purchase) => keys.has(purchase.itemId));
}

/**
 * The equipped item's id for this ecosystem. Settings may hold an id from
 * the other ecosystem (after switching mode); then its default is used.
 */
export function equippedId(settings, kind) {
  const id = settings[SETTING_FOR_KIND[kind]];
  const item = findShopItem(kind, id);
  return item && !item.comingSoon ? id : activeEcosystem().defaults[SETTING_FOR_KIND[kind]];
}

/** The sound pack that goes with a theme, or undefined. */
export function matchingSound(themeId) {
  return findShopItem('sound', activeEcosystem().matchingSounds?.[themeId]);
}
