/* =====================================================================
   SETTINGS DRAFT
   Settings tab edits a copy (app.ui.settingsDraft); saved only on Save.
   Durations stay as text while typing so half-typed numbers don't jump.
   ===================================================================== */

import { t } from '../core/theme-engine.js';
import { DURATION_LIMITS } from '../data/model.js';

// Copy keys for each duration's label, used in error messages.
export const DURATION_LABEL_KEYS = { focus: 'set.focusMin', shortBreak: 'set.shortMin', longBreak: 'set.longMin' };

// Editable copy of the settings, with the durations as strings for the text inputs.
export function createSettingsDraft(settings) {
  const draft = structuredClone(settings);
  for (const key of Object.keys(DURATION_LIMITS)) draft.durations[key] = String(settings.durations[key]);
  return draft;
}

/** { focus?: message, shortBreak?: message, longBreak?: message } */
export function settingsErrors(draft) {
  const errors = {};
  if (!draft) return errors;
  for (const [key, [min, max]] of Object.entries(DURATION_LIMITS)) {
    const raw = String(draft.durations[key] ?? '').trim();
    const value = Number(raw);
    // Number('') is 0, so empty input is checked separately.
    if (raw === '' || !Number.isInteger(value) || value < min || value > max) {
      errors[key] = t('set.err.range', { label: t(DURATION_LABEL_KEYS[key]), min, max });
    }
  }
  return errors;
}

/** Convert draft to real settings; task sort & achievementsCollapsed persist from current. */
export function draftToSettings(draft, current) {
  const settings = structuredClone(draft);
  for (const key of Object.keys(DURATION_LIMITS)) settings.durations[key] = Number(draft.durations[key]);
  settings.taskSort = current.taskSort;
  settings.achievementsCollapsed = current.achievementsCollapsed;
  return settings;
}

export function hasUnsavedSettings(app) {
  const draft = app.ui.settingsDraft;
  if (!draft) return false;
  const comparable = (settings) => {
    const copy = structuredClone(settings);
    for (const key of Object.keys(DURATION_LIMITS)) copy.durations[key] = String(copy.durations[key]);
    delete copy.taskSort;
    delete copy.achievementsCollapsed;
    return JSON.stringify(copy);
  };
  return comparable(draft) !== comparable(app.settings());
}
