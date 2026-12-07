/* =====================================================================
   MUTE BUTTON AND VOLUME
   The header's mute button switches the same Sound setting as the Settings
   tab. Hovering over it (or tabbing to it) shows a volume slider. Touch
   screens have the slider in Settings. Both are saved straight away.
   ===================================================================== */

import { t } from '../core/theme-engine.js';
import * as data from '../data/index.js';
import { saveChange } from '../app/saving.js';
import { shareSettings } from '../app/account.js';
import { setOutputLevel } from '../audio/player.js';
import { actionButton } from '../ui/components.js';

export function muteButton(app) {
  const { alertSound, volume } = app.settings();
  const isOn = alertSound && volume > 0;
  return `
    <div class="vol">
      ${actionButton('toggleMute', '', {
        className: `icon-btn vol-btn${isOn ? '' : ' muted'}`,
        icon: isOn ? 'volume' : 'mute',
        ariaLabel: t(isOn ? 'sound.mute' : 'sound.unmute'),
      })}
      <div class="vol-pop"><div class="vol-box">
        <input type="range" class="range" min="0" max="100" step="5" value="${alertSound ? volume : 0}"
          aria-label="${t('set.volume')}" data-live="headerVolume" data-commit="saveHeaderVolume" data-focus-id="headerVolume">
      </div></div>
    </div>`;
}

/** Save only the sound settings, and keep an open Settings draft in step. */
function saveSound(app, changes) {
  const previous = app.settings();
  const settings = { ...previous, ...changes };
  const show = (value) => {
    app.data.settings = value;
    if (app.ui.settingsDraft) Object.assign(app.ui.settingsDraft, { alertSound: value.alertSound, volume: value.volume });
    setOutputLevel(value);
  };
  return saveChange(app, {
    apply: () => show(settings),
    revert: () => show(previous),
    remote: async () => {
      app.data.settings = await data.saveSettings(settings);
      await shareSettings(app.data.settings);
    },
  });
}

export const actions = {
  toggleMute(app) {
    const { alertSound, volume } = app.settings();
    if (alertSound && volume > 0) saveSound(app, { alertSound: false });
    else saveSound(app, { alertSound: true, volume: volume || 70 });
  },
};

export const liveUpdates = {
  // While dragging: hear the change without redrawing.
  headerVolume(app, value) {
    setOutputLevel({ alertSound: true, volume: Number(value) });
  },
  // Dragging to 0 mutes and keeps the old volume for when it's unmuted.
  saveHeaderVolume(app, value) {
    const volume = Number(value);
    saveSound(app, volume ? { alertSound: true, volume } : { alertSound: false });
  },
};
