/* =====================================================================
   SCREEN: SHOP
   Spend the shared currency on themes, sound packs and profile pictures.
   Items and the currency's name come from the active ecosystem
   (src/content/professional/ or src/content/brainrot/), so this screen
   never needs editing to add content.
   ===================================================================== */

import { escapeHtml } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { t, applyTheme } from '../core/theme-engine.js';
import * as data from '../data/index.js';
import { SETTING_FOR_KIND, equippedId, findShopItem, itemKey, matchingSound, ownsItem, shopItems } from '../shop/catalog.js';
import { playPackEvent, previewSoundPack } from '../audio/player.js';
import { playSound } from '../services/sound.js';
import { playEffect, preloadEffects } from '../app/effects.js';
import { saveChange } from '../app/saving.js';
import { shareSettings } from '../app/account.js';
import { createSettingsDraft } from '../app/settings-draft.js';
import { actionButton, avatarHtml, balanceHtml, disabledButton, segmentButton, swatchHtml } from '../ui/components.js';

/** The Shop's tabs. Items come from the active ecosystem (src/shop/catalog.js). */
const SHOP_CATEGORIES = [
  { id: 'theme', labelKey: 'shop.themes', descriptionKey: 'shop.themesSub' },
  { id: 'sound', labelKey: 'shop.sounds', descriptionKey: 'shop.soundsSub' },
  { id: 'avatar', labelKey: 'shop.avatars', descriptionKey: 'shop.avatarsSub' },
];

// Falls back to the first category if the saved one is unknown.
const categoryFor = (kind) => SHOP_CATEGORIES.find((category) => category.id === kind) || SHOP_CATEGORIES[0];

// The Shop tab: balance, category switch and the items of the chosen kind.
export function shopScreen(app) {
  const category = categoryFor(app.ui.shopCategory);
  const balance = app.balance();
  const equipped = equippedId(app.settings(), category.id);

  const tabs = SHOP_CATEGORIES.map((c) => segmentButton('setShopCategory', c.id, t(c.labelKey), c.id === category.id)).join('');
  const items = shopItems(category.id)
    .map((item) => shopItemRow(app, item, balance, equipped))
    .join('');

  return `
    <div class="shop-bal" data-shop>
      <span class="shop-bal-icon" aria-hidden="true">${icon('coins')}</span>
      <span><b>${balanceHtml(app)}</b> ${t('currency.unit')}</span>
      <span class="small muted" style="margin-left:auto">${t('shop.title')}</span>
    </div>
    <div class="seg" role="group" aria-label="${t('shop.cats')}" style="margin-bottom:10px">${tabs}</div>
    <p class="small muted" style="margin:0 2px 10px">${t(category.descriptionKey)}</p>
    <ul class="shop-list">${items}</ul>`;
}

// Small preview on the left of a row: theme colors, the sound pack's icon, or the profile picture.
function shopItemThumbnail(app, item) {
  if (item.kind === 'theme') return swatchHtml(item.swatch, 'swatch sw-mini');
  if (item.kind === 'sound') return `<span class="shop-thumb" aria-hidden="true">${icon(item.icon)}</span>`;
  if (item.id === 'initials') return avatarHtml(app.user, 'initials', 'shop-thumb av-ini');
  return avatarHtml(app.user, item.id, 'shop-thumb round');
}

/** The button on a shop row: Equipped / Equip / Buy / Need more / Owned · coming soon. */
function shopItemButton(app, item, balance, equipped) {
  const key = itemKey(item.kind, item.id);
  const owned = ownsItem(app.data.purchases, item.kind, item.id);

  if (owned && item.comingSoon) return `<span class="tag">${t('currency.soon')}</span>`;
  if (owned && equipped === item.id) return disabledButton(t('currency.equipped'), 'check');
  if (owned) return actionButton('equipItem', t('currency.equip'), { arg: key, className: 'btn btn-sm' });
  if (balance >= item.price) return actionButton('buyItem', t('currency.buy', { n: item.price }), { arg: key, className: 'btn btn-primary btn-sm' });
  return disabledButton(t('currency.need', { n: item.price - balance }));
}

// One shop row: thumbnail, name, description, price, and the preview/buy/equip buttons.
function shopItemRow(app, item, balance, equipped) {
  const previewButton =
    item.kind === 'sound'
      ? actionButton('previewSound', '', {
          arg: item.id,
          className: 'icon-btn',
          icon: 'volume',
          ariaLabel: t('shop.previewLabel', { name: item.name }),
        })
      : '';
  const comingSoonTag = item.comingSoon ? ` <span class="tag">${t('currency.soonTag')}</span>` : '';
  const price = item.price ? t('currency.priceTag', { n: item.price }) : t('currency.free');

  return `
    <li class="shop-item">
      ${shopItemThumbnail(app, item)}
      <div class="grow" style="min-width:0">
        <div class="tc-name">${escapeHtml(item.name)}${comingSoonTag}</div>
        <div class="tc-desc">${escapeHtml(item.description)}</div>
        <div class="small muted">${price}</div>
      </div>
      <div class="shop-acts">${previewButton}${shopItemButton(app, item, balance, equipped)}</div>
    </li>`;
}

/** The button on the "equipped" toast that offers the theme's matching sounds, or null if there's nothing to offer. */
function matchingSoundOffer(app, themeId) {
  const sound = matchingSound(themeId);
  if (!sound || equippedId(app.settings(), 'sound') === sound.id) return null;
  if (ownsItem(app.data.purchases, 'sound', sound.id)) return { name: 'equipItem', arg: itemKey('sound', sound.id), label: t('shop.useSounds') };
  return { name: 'openShop', arg: 'sound', label: t('shop.getSounds') };
}

// Button handlers for the Shop.
export const actions = {
  // Go to the Shop, optionally on a category (e.g. from Profile → "Change picture").
  openShop(app, category) {
    if (SHOP_CATEGORIES.some((c) => c.id === category)) app.ui.shopCategory = category;
    app.navigate('shop');
  },
  // Switch between themes, sounds and profile pictures.
  setShopCategory(app, category) {
    app.ui.shopCategory = category;
    app.ui.focusAfterRender = 'setShopCategory:' + category;
    app.render();
  },
  // Play a sound pack's preview (ignores the Sound setting, since the user asked for it).
  previewSound(app, packId) {
    previewSoundPack(packId);
  },

  /** arg = '<kind>:<id>', e.g. 'sound:tung-tung-tung-sahur'. */
  buyItem(app, arg) {
    const [kind, id] = arg.split(':');
    const item = findShopItem(kind, id);
    const balance = app.balance();
    // Same checks as the button state, repeated in case the screen was out of date.
    // The backend checks again in preparePurchase().
    if (!item || balance < item.price || ownsItem(app.data.purchases, kind, id)) return;

    app.askConfirm({
      title: t('currency.buy.title', { name: item.name }),
      body: app.hasUnlimitedBalance()
        ? t('currency.buy.bodyUnlimited', { price: item.price })
        : t('currency.buy.body', { price: item.price, left: balance - item.price }),
      confirmLabel: t('currency.buy.yes'),
      onConfirm: async () => {
        app.ui.focusAfterRender = item.comingSoon ? 'setShopCategory:' + kind : 'equipItem:' + arg;
        const result = await saveChange(app, {
          // Not shown until the backend confirms, so a failed purchase never looks bought.
          remote: async () => app.data.purchases.push(await data.purchase(arg, item.price)),
        });
        if (!result.ok) return;
        // Buying a sound pack plays its own signature sound; anything else is a small win.
        if (kind === 'sound') playPackEvent(id, 'sessionEnd');
        else playSound('smallWin');
        playEffect('purchase');
        const message = item.comingSoon ? t('currency.boughtSoon', { name: item.name }) : t('currency.bought', { name: item.name });
        app.toast(message, 'success', 'coins');
        app.render();
      },
    });
  },

  /** arg = '<kind>:<id>'. Saved in settings so it follows the account. */
  async equipItem(app, arg) {
    const [kind, id] = arg.split(':');
    const item = findShopItem(kind, id);
    if (!item || item.comingSoon || !ownsItem(app.data.purchases, kind, id)) return;

    const settingKey = SETTING_FOR_KIND[kind];
    const previous = app.settings();
    const settings = { ...previous, [settingKey]: id };
    app.ui.focusAfterRender = 'setShopCategory:' + kind;

    const result = await saveChange(app, {
      // Equipping applies right away (theme switches instantly) and is undone if the save fails.
      apply: () => {
        app.data.settings = settings;
        if (kind === 'theme') applyTheme(id);
      },
      revert: () => {
        app.data.settings = previous;
        if (kind === 'theme') applyTheme(previous.theme);
      },
      remote: async () => {
        app.data.settings = await data.saveSettings(settings);
        await shareSettings(app.data.settings);
      },
    });
    if (!result.ok) return;
    // Keep an open Settings draft in step, so it doesn't later save the old item back.
    if (app.ui.settingsDraft) app.ui.settingsDraft = createSettingsDraft(app.settings());
    if (kind === 'sound') previewSoundPack(id);
    else playSound('smallWin');
    if (kind === 'theme') preloadEffects(); // so a new theme's animations are ready when they're needed
    // Equipping something else makes an earlier offer out of date.
    app.toasts = app.toasts.filter((toast) => !['equipItem', 'openShop'].includes(toast.action?.name));
    app.toast(t('currency.equippedToast', { name: item.name }), 'success', '', kind === 'theme' ? matchingSoundOffer(app, id) : null);
    app.render();
  },
};
