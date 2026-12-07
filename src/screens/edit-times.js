/* =====================================================================
   DIALOG: EDIT TIMES
   Changes the timer lengths without leaving the Timer screen. Opened from
   the clock or the "Edit times" link, while no session is in progress.
   Uses the same fields, checks and draft as the Settings tab.
   ===================================================================== */

import { t } from '../core/theme-engine.js';
import * as data from '../data/index.js';
import { saveChange } from '../app/saving.js';
import { shareSettings } from '../app/account.js';
import { createSettingsDraft, draftToSettings, settingsErrors } from '../app/settings-draft.js';
import { actionButton } from '../ui/components.js';
import { durationRow } from './settings.js';

export function editTimesDialog(app) {
  const errors = settingsErrors(app.ui.settingsDraft);
  return `
    <div class="backdrop center" data-action="backdropClick" data-arg="modal">
      <div class="dialog dialog-sm trap edit-times" role="dialog" aria-modal="true" aria-labelledby="times-title">
        <form data-form="editTimes" novalidate>
          <h2 id="times-title">${t('times.title')}</h2>
          ${durationRow(app, 'focus', errors)}
          ${durationRow(app, 'shortBreak', errors)}
          ${durationRow(app, 'longBreak', errors)}
          <p class="hint">${t('times.note')}</p>
          <div class="dialog-foot">
            ${actionButton('closeModal', t('set.cancel'), { className: 'btn', focusId: 'closeModal:times' })}
            <button type="submit" class="btn btn-primary" data-save-times data-focus-id="saveTimes"
              ${Object.keys(errors).length ? 'disabled' : ''}>${t('set.save')}</button>
          </div>
        </form>
      </div>
    </div>`;
}

export const actions = {
  openEditTimes(app, arg, element) {
    app.ui.settingsDraft = createSettingsDraft(app.settings());
    app.ui.returnFocusId = element.dataset.focusId;
    app.ui.openModal = 'editTimes';
    app.ui.focusAfterRender = 'settingsDraft.durations.focus';
    app.render();
  },
};

export const forms = {
  // Save only the timer lengths; every other setting stays as it is.
  async editTimes(app) {
    if (Object.keys(settingsErrors(app.ui.settingsDraft)).length) return;
    const previous = app.settings();
    const settings = { ...previous, durations: draftToSettings(app.ui.settingsDraft, previous).durations };
    app.closeModal(true);
    const result = await saveChange(app, {
      apply: () => (app.data.settings = settings),
      revert: () => (app.data.settings = previous),
      remote: async () => {
        app.data.settings = await data.saveSettings(settings);
        await shareSettings(app.data.settings); // the timer uses the new lengths
      },
    });
    if (result.ok) app.toast(t('times.saved'), 'success');
  },
};
