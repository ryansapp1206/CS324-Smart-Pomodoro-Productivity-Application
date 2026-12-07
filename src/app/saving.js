/* =====================================================================
   SAVING CHANGES
   Every change follows: apply() → remote() → success "Synced" or failure revert() + Retry.
   ===================================================================== */

import { writeCache, logout } from './account.js';

/**
 * options:
 *   remote   () => Promise    data call, e.g. () => data.saveTask(task)
 *   apply    () => void       optional local change shown before save finishes
 *   revert   () => void       optional undo of apply() if save fails
 *   quiet    true             don't show red banner (caller shows error itself)
 * Returns { ok: true, value } or { ok: false, error }.
 */
export async function saveChange(app, options) {
  const { remote, apply, revert, quiet = false } = options;
  if (apply) apply();
  app.syncState = 'syncing';
  app.render();

  try {
    const value = await remote();
    app.syncState = 'synced';
    app.lastSyncedAt = Date.now();
    app.failedSave = null;
    await writeCache(app);
    app.render();
    return { ok: true, value };
  } catch (error) {
    if (revert) revert();
    // The session ended (signed out in another tab): go to the login screen
    // instead of offering a Retry that can't succeed.
    if (error.code === 'signed-out') {
      await logout(app, { notice: error.message });
      return { ok: false, error };
    }
    app.syncState = error.code === 'network' ? 'offline' : 'failed';
    // Retry runs the exact same change again.
    if (!quiet) app.failedSave = { message: error.message, retry: () => saveChange(app, options) };
    app.render();
    return { ok: false, error };
  }
}
