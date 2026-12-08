/* =====================================================================
   KEYBOARD SHORTCUTS (plain functions, so they're easy to unit test)
   Space starts, pauses or resumes the timer when nothing on the page has
   keyboard focus. The Timer screen's hint promises this. When a button or
   field has focus, Space keeps its normal job there.
   ===================================================================== */

// Elements that use Space themselves.
export const SPACE_ELEMENTS = 'button, a, input, select, textarea, summary, [contenteditable], [role=button], [role=checkbox], [role=slider]';

// Which timer action Space runs for each timer status.
const ACTION_FOR_STATUS = { idle: 'startTimer', running: 'pauseTimer', paused: 'resumeTimer' };

/**
 * The timer action Space should run, or null when it should do nothing.
 * `view` is the part of the app state that matters: { signedIn, screen, tab, loadState, layer, status }.
 * `layer` is true while a dialog, confirm box, menu or popover is open.
 * `onControl` is true when the focused element handles Space itself.
 */
export function timerActionForSpace(view, onControl) {
  const onTimerScreen = view.signedIn && view.screen === 'main' && view.tab === 'timer' && view.loadState === 'ready';
  if (!onTimerScreen || view.layer || onControl) return null;
  return ACTION_FOR_STATUS[view.status] || null;
}
