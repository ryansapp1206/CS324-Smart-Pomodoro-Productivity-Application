/* =====================================================================
   POPUP APP
   One App per page. It holds the signed-in user, their account data, a
   mirror of the timer (owned by src/services/timer-service.js) and all UI state.

   Where things live:
     account.js        sign in / out, loading data, the local cache
     saving.js         saving a change to the backend (with Retry on failure)
     timer-client.js   sending timer commands, the on-screen clock, session alerts
     deadlines.js      the "tasks due soon" banner
     render.js         drawing the screen
     events.js         clicks, typing and keyboard
     ../screens/       one file per screen, each with its render function and actions
   ===================================================================== */

import { t } from '../core/theme-engine.js';
import { makeId, fromDayKey } from '../core/utils.js';
import { DEFAULT_SETTINGS } from '../data/model.js';
import { ACHIEVEMENTS, REWARDS, balanceOf, hasUnlimitedBalance, unlockedAchievementIds } from '../shop/progress.js';
import { createIdleTimer } from '../timer/rules.js';
import { createUiState, taskFormSnapshot } from './state.js';
import { createSettingsDraft, hasUnsavedSettings } from './settings-draft.js';
import { applyAppearance } from './account.js';
import { playEffect } from './effects.js';
import { playSound } from '../services/sound.js';
import { renderApp, renderToasts } from './render.js';
import { emptySyncView } from './sync-client.js';

// Lower rank sorts first. Tasks with no priority get rank 3 (last) in sortTasks().
const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

export class App {
  constructor(hostElement) {
    this.user = null;
    this.data = null; // { tasks, sessions, purchases, settings }
    this.loadState = 'idle'; // idle | loading | ready | error
    this.syncState = 'synced'; // synced | syncing | offline | failed
    this.failedSave = null; // { message, retry } after a save fails
    this.showingCachedData = false;
    this.lastSyncedAt = null;
    this.pendingCount = 0; // finished sessions waiting to be saved
    this.pendingVisibleAt = 0; // when the "waiting to sync" banner may appear

    this.ui = createUiState();
    this.timer = createIdleTimer();
    this.toasts = [];
    this.alert = null; // session-complete card
    this.sync = emptySyncView(); // device sync over the local network (src/app/sync-client.js)

    // Three fixed layers: the screen (redrawn on every render), toasts/alerts (drawn
    // separately so they don't wipe typed input), and a hidden live region that
    // screen readers read aloud (see announce()).
    hostElement.innerHTML = `
      <div class="app-host" style="height:100%"></div>
      <div class="toast-layer"></div>
      <div class="sr-only" aria-live="polite" data-announcer></div>`;
    this.root = hostElement;
    this.screenHost = hostElement.querySelector('.app-host');
    this.toastHost = hostElement.querySelector('.toast-layer');
    this.announcer = hostElement.querySelector('[data-announcer]');
  }

  // Redraw the current screen from state (see render.js).
  render() {
    renderApp(this);
  }

  // Redraw only the toast and alert layer.
  renderToasts() {
    renderToasts(this);
  }

  /* ----------------------------- Account data ----------------------------- */

  // The signed-in user's settings, or the defaults before data has loaded.
  settings() {
    return (this.data && this.data.settings) || DEFAULT_SETTINGS;
  }

  // All tasks (empty before data has loaded).
  tasks() {
    return this.data ? this.data.tasks : [];
  }

  // One task by id, or undefined.
  findTask(taskId) {
    return this.tasks().find((task) => task.id === taskId);
  }

  /** Focus sessions per task id, worked out from the session history. */
  sessionCounts() {
    const counts = new Map();
    for (const session of this.data ? this.data.sessions : []) {
      if (session.taskId) counts.set(session.taskId, (counts.get(session.taskId) || 0) + 1);
    }
    return counts;
  }

  // Unfinished tasks in the order the user picked on the Tasks screen (due date or priority).
  openTasksSorted() {
    return sortTasks(
      this.tasks().filter((task) => !task.completed),
      this.settings().taskSort
    );
  }

  // Finished tasks, most recently completed first.
  completedTasks() {
    return this.tasks()
      .filter((task) => task.completed)
      .sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)));
  }

  /** Currency balance (called points, aura, … depending on the theme). */
  balance() {
    return this.data ? balanceOf(this.data) : 0;
  }

  // True for accounts with the unlimited grant (the demo account).
  hasUnlimitedBalance() {
    return Boolean(this.data && hasUnlimitedBalance(this.data));
  }

  /* ------------------------------- Feedback ------------------------------- */

  /** Screen-reader announcement. */
  announce(message) {
    // Clear, then set after a short delay: screen readers only announce a change,
    // so repeating the same message would otherwise be silent.
    this.announcer.textContent = '';
    setTimeout(() => (this.announcer.textContent = message), 60);
  }

  /**
   * A short message at the bottom. iconName is from src/core/icons.js.
   * action: optional button { name, arg, label }, e.g. Undo. These toasts stay a little longer.
   */
  toast(message, kind = 'info', iconName = '', action = null) {
    const toast = { id: makeId(), message, kind, iconName, action };
    this.toasts.push(toast);
    // At most 3 on screen; the oldest goes first. Each one removes itself after a few seconds.
    if (this.toasts.length > 3) this.toasts.shift();
    this.renderToasts();
    setTimeout(
      () => {
        this.toasts = this.toasts.filter((other) => other.id !== toast.id);
        this.renderToasts();
      },
      action ? 8000 : 4000
    );
  }

  // Ids of the achievements unlocked so far.
  achievementIds() {
    return this.data ? unlockedAchievementIds(this.data) : new Set();
  }

  /** Toast every achievement unlocked since `before` (a Set of ids). */
  celebrateNewAchievements(before) {
    if (this.settings().showAchievements === false) return; // still tracked, just no pop-ups
    const after = this.achievementIds();
    if ([...after].some((id) => !before.has(id))) {
      playSound('achievement');
      playEffect('achievement');
    }
    for (const achievement of ACHIEVEMENTS) {
      if (after.has(achievement.id) && !before.has(achievement.id)) {
        const name = t('ach.' + achievement.id);
        const message = `${t('ach.toast', { name })} ${t('currency.earned', { n: REWARDS.achievement })}`;
        this.toast(message, 'success', achievement.icon);
      }
    }
  }

  /* -------------------------- Navigation and dialogs -------------------------- */

  /** Ask for confirmation. dialog = { title, body, confirmLabel, cancelLabel?, danger?, onConfirm }. */
  askConfirm(dialog) {
    // Remember what had focus so it can be focused again when the dialog closes (keyboard users).
    dialog.returnFocusId = document.activeElement?.dataset?.focusId || null;
    this.ui.confirmDialog = dialog;
    this.ui.focusAfterRender = 'confirmCancel:';
    this.render();
  }

  navigate(destination) {
    const go = () => {
      this.ui.openMenuTaskId = null;
      this.ui.openPopover = null;
      if (destination === 'profile') {
        if (this.ui.screen === 'main') this.ui.previousTab = this.ui.tab;
        this.ui.screen = 'profile';
        this.ui.profileForm = { displayName: this.user.displayName, error: null, isBusy: false };
        this.ui.focusAfterRender = 'goBack:';
      } else if (destination === 'devices') {
        if (this.ui.screen === 'main') this.ui.previousTab = this.ui.tab;
        this.ui.screen = 'devices';
        this.ui.deviceName = null;
        this.ui.focusAfterRender = 'goBack:';
      } else {
        this.ui.screen = 'main';
        this.ui.tab = destination;
        if (destination === 'settings') this.ui.settingsDraft = createSettingsDraft(this.settings());
        this.ui.focusAfterRender = 'tab:' + destination;
      }
      this.render();
    };

    const leavingDirtySettings = this.ui.tab === 'settings' && this.ui.screen === 'main' && destination !== 'settings' && hasUnsavedSettings(this);

    if (!leavingDirtySettings) return go();
    this.askConfirm({
      title: t('set.discard.title'),
      body: t('set.discard.body'),
      confirmLabel: t('set.discard.yes'),
      danger: true,
      onConfirm: () => {
        applyAppearance(this); // undo a previewed theme
        this.ui.settingsDraft = null;
        go();
      },
    });
  }

  /** Close the task form or picker. Asks first if the task form has unsaved edits. */
  closeModal(force = false) {
    const form = this.ui.taskForm;
    if (!force && this.ui.openModal === 'taskForm' && form && taskFormSnapshot(form) !== form.originalSnapshot) {
      this.askConfirm({
        title: t('form.discard.title'),
        body: t('form.discard.body'),
        confirmLabel: t('form.discard.yes'),
        cancelLabel: t('form.discard.no'),
        danger: true,
        onConfirm: () => this.closeModal(true),
      });
      return;
    }
    this.ui.openModal = null;
    this.ui.taskForm = null;
    this.ui.focusAfterRender = this.ui.returnFocusId;
    this.render();
  }
}

/** Sort open tasks by due date or by priority, with the other as a tie-breaker. */
export function sortTasks(tasks, sortBy) {
  const priorityRank = (task) => (task.priority in PRIORITY_ORDER ? PRIORITY_ORDER[task.priority] : 3);
  const dueTime = (task) => (task.dueDate ? fromDayKey(task.dueDate).getTime() : Infinity);
  const created = (a, b) => String(a.createdAt).localeCompare(String(b.createdAt));
  return [...tasks].sort((a, b) => {
    if (sortBy === 'priority') return priorityRank(a) - priorityRank(b) || dueTime(a) - dueTime(b) || created(a, b);
    return dueTime(a) - dueTime(b) || priorityRank(a) - priorityRank(b) || created(a, b);
  });
}
