/* =====================================================================
   ACCOUNT: start-up, sign in / out and loading data
   Data is loaded from the backend each time the page opens. A copy is
   cached on this computer and shown (with a Retry banner) if loading fails.
   ===================================================================== */

import { storage, STORAGE_KEYS } from '../core/storage.js';
import { applyReducedMotion, applyTheme, setAccent, setMode, t } from '../core/theme-engine.js';
import { DEFAULT_MODE } from '../content/index.js';
import * as data from '../data/index.js';
import { createIdleTimer } from '../timer/rules.js';
import { hasBrainrotUnlock } from '../shop/progress.js';
import { usedBrainrotBefore } from '../shop/catalog.js';
import { createUiState } from './state.js';
import { checkDeadlineBanner } from './deadlines.js';
import { listenToBackground, showUnseenAlert, startClock } from './timer-client.js';
import { setOutputLevel } from '../audio/player.js';
import { preloadEffects } from './effects.js';
import { listenToSync } from './sync-client.js';

/** Mode (content ecosystem), theme, button color and reduced motion from the saved settings (also undoes a Settings preview). */
export function applyAppearance(app) {
  setMode(app.settings().mode);
  setAccent(app.settings().accent);
  applyTheme(app.settings().theme);
  applyReducedMotion(app.settings().reduceMotion);
  setOutputLevel(app.settings());
  preloadEffects();
}

/** Keep a copy of the settings for the timer and reminders (src/services/). */
export async function shareSettings(settings) {
  await storage.set(STORAGE_KEYS.settings, settings);
}

// Save the loaded account data on this device so it can still be shown if a later load fails.
export async function writeCache(app) {
  if (app.user && app.data) await storage.set(STORAGE_KEYS.cache(app.user.id), app.data);
}

/** Sessions from the backend plus any still waiting in the queue (no duplicates). */
export function mergeSessions(saved, pending) {
  const byId = new Map(saved.map((session) => [session.id, session]));
  for (const session of pending) if (!byId.has(session.id)) byId.set(session.id, session);
  return [...byId.values()].sort((a, b) => a.startedAt.localeCompare(b.startedAt));
}

function takeResetCode() {
  const params = new URLSearchParams(location.search);
  if (!params.has('reset')) return null;
  const code = params.get('reset') || '';
  params.delete('reset');
  const query = params.toString();
  try {
    history.replaceState(history.state, '', location.pathname + (query ? `?${query}` : '') + location.hash);
  } catch {
    /* the link still works once */
  }
  return code;
}

async function checkResetLink(code) {
  try {
    return { email: await data.checkResetCode(code) };
  } catch {
    return { error: t('auth.err.resetLink') };
  }
}

async function openResetScreen(app, email, code, wasSignedIn) {
  if (wasSignedIn) await logout(app);
  Object.assign(app.ui, { screen: 'reset', resetEmail: email, resetCode: code, errors: {}, notice: null });
  app.ui.focusAfterRender = 'authForm.password';
  app.render();
}

function showExpiredLink(app, message) {
  Object.assign(app.ui, { screen: 'forgot', errors: { form: message }, notice: null });
  app.ui.focusAfterRender = 'authForm.email';
  app.render();
}

/** Page opened: restore the timer and the signed-in user (stay signed in, req 1.4). */
export async function boot(app) {
  const savedSettings = await storage.get(STORAGE_KEYS.settings);
  setMode(savedSettings ? savedSettings.mode : DEFAULT_MODE);
  setAccent(savedSettings && savedSettings.accent);
  applyTheme(savedSettings && savedSettings.theme); // the user's theme, or the default when signed out
  app.timer = (await storage.get(STORAGE_KEYS.timer)) || createIdleTimer();
  listenToBackground(app);
  startClock(app);

  const resetCode = takeResetCode();
  const resetLink = resetCode === null ? null : await checkResetLink(resetCode);
  const user = await data.getCurrentUser();
  if (resetLink && resetLink.email) return openResetScreen(app, resetLink.email, resetCode, Boolean(user));
  if (resetLink && !user) return showExpiredLink(app, resetLink.error);
  if (!user) return app.render();
  app.user = user;
  app.ui.screen = 'main';
  await listenToSync(app);
  await loadAccount(app);
  await showUnseenAlert(app);
  if (resetLink) app.toast(resetLink.error, 'danger', 'alert'); // signed in, bad link
}

export async function signIn(app, user) {
  app.user = user;
  app.ui = createUiState();
  app.ui.screen = 'main';
  app.alert = null;
  await listenToSync(app);
  await loadAccount(app);
}

export async function logout(app, { notice = null } = {}) {
  await data.signOut(); // src/services/index.js clears the timer when it sees this
  Object.assign(app, {
    user: null,
    data: null,
    loadState: 'idle',
    syncState: 'synced',
    failedSave: null,
    showingCachedData: false,
    pendingCount: 0,
    alert: null,
    toasts: [],
    timer: createIdleTimer(),
    ui: createUiState(),
  });
  setMode(DEFAULT_MODE); // back to the professional look
  setAccent();
  applyTheme();
  applyReducedMotion(false);
  app.ui.notice = notice || t('logout.notice'); // after the theme switch, so it's in the default theme's words
  app.ui.focusAfterRender = 'authForm.email';
  app.render();
  app.renderToasts();
}

/**
 * Load everything for the signed-in account. Falls back to the cached copy.
 * quiet: reload in place without the loading screen (another device's changes arrived).
 */
export async function loadAccount(app, { showToast = false, quiet = false } = {}) {
  if (!app.user) return;
  if (!quiet) {
    app.loadState = 'loading';
    app.render();
  }

  try {
    // The four loads run in parallel; if any one fails, the catch below uses the cache.
    const [tasks, sessions, settings, savedPurchases] = await Promise.all([
      data.getTasks(),
      data.getSessions(),
      data.getSettings(),
      data.getPurchases(),
    ]);
    // People who already used Brainrot mode keep it, so nobody gets stuck in it without its switch.
    const keepsBrainrot = !hasBrainrotUnlock({ purchases: savedPurchases }) && usedBrainrotBefore(settings, savedPurchases);
    const purchases = keepsBrainrot ? await data.unlockBrainrot() : savedPurchases;
    const { wins: oddsWins = 0 } = (await storage.get(STORAGE_KEYS.odds(app.user.id))) || {};
    // Finished sessions that haven't been saved yet still count in the stats.
    const pending = (await storage.get(STORAGE_KEYS.pendingSessions)) || [];
    app.data = { tasks, sessions: mergeSessions(sessions, pending), settings, purchases, oddsWins };
    if (quiet) app.user = (await data.getCurrentUser()) || app.user; // the name may have changed on another device
    app.pendingCount = pending.length;
    Object.assign(app, { loadState: 'ready', syncState: 'synced', showingCachedData: false, failedSave: null });
    app.lastSyncedAt = Date.now();
    await writeCache(app);
    await shareSettings(settings);
    if (showToast) app.toast(t('sync.refreshed'), 'success');
  } catch (error) {
    if (error.code === 'signed-out') return logout(app, { notice: error.message });
    const cached = await storage.get(STORAGE_KEYS.cache(app.user.id));
    app.syncState = error.code === 'network' ? 'offline' : 'failed';
    if (cached) {
      app.data = cached;
      app.loadState = 'ready';
      app.showingCachedData = true;
    } else {
      app.loadState = 'error';
    }
  }
  // A quiet reload leaves a Settings preview alone until it's saved or cancelled.
  if (app.data && !(quiet && app.ui.tab === 'settings')) applyAppearance(app);
  app.render();
  if (app.loadState === 'ready') await checkDeadlineBanner(app);
}
