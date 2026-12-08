/* =====================================================================
   DEV CONSOLE (development only, remove or keep hidden before release)
   Timer speed control (1×, 10×, 60×), "End session now" and a switch
   that makes the easter egg games winnable every time (for live demos).
   Available to demo account or when CONFIG.devTools is true.
   Opened via ?dev query param or Ctrl+Shift+D. Closes on demo logout.
   Uses timer service dev commands (setSpeed, endNow in timer-service.js).
   ===================================================================== */

import { icon } from '../core/icons.js';
import { CONFIG } from '../config.js';
import { handleTimerCommand } from '../services/index.js';
import { DEMO_USER } from '../data/demo-data.js';
import { isRigged, setRigged } from '../screens/odds.js';

// 60× turns each timer minute into one real second.
const SPEEDS = [1, 10, 60];
let panel = null;
let openWhenAllowed = false; // ?dev in URL: open once demo account is signed in

/** Demo account always gets the console; others only when CONFIG.devTools is on. */
function isAllowed(app) {
  return CONFIG.devTools || Boolean(app.user && app.user.id === DEMO_USER.id);
}

// Load the console's CSS and listen for Ctrl+Shift+D. Called once at start-up.
export function startDevConsole(app) {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  // Resolved relative to this file, so it works no matter which page loaded the app.
  link.href = new URL('./console.css', import.meta.url).href;
  document.head.appendChild(link);

  openWhenAllowed = new URLSearchParams(location.search).has('dev');
  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey && event.shiftKey && event.key.toLowerCase() === 'd' && isAllowed(app)) {
      event.preventDefault();
      panel ? close() : open(app);
    }
  });
  refreshDevConsole(app);
}

// Create the panel. Its own click listener keeps it out of the app's event system.
function open(app) {
  panel = document.createElement('aside');
  panel.className = 'dev-console';
  panel.setAttribute('aria-label', 'Developer console');
  document.body.appendChild(panel);
  panel.addEventListener('click', (event) => onClick(app, event));
  draw(app);
}

// Remove the panel.
function close() {
  panel.remove();
  panel = null;
}

function draw(app) {
  if (!panel) return;
  const speed = app.timer.speed || 1;
  const speedButtons = SPEEDS.map(
    (value) =>
      `<button type="button" data-dev="speed" data-value="${value}" aria-pressed="${speed === value}" aria-label="${value} times speed">${value}${icon('x', 'i i-glyph dev-times')}</button>`
  ).join('');
  panel.innerHTML = `
    <div class="dev-head"><b>Dev console</b><button type="button" data-dev="close" aria-label="Close">${icon('x', 'i i-glyph')}</button></div>
    <div class="dev-label">Timer speed</div>
    <div class="dev-row">${speedButtons}</div>
    <button type="button" class="dev-wide" data-dev="endNow" ${app.timer.status === 'idle' ? 'disabled' : ''}>End session now</button>
    <button type="button" class="dev-wide" data-dev="rig" aria-pressed="${isRigged()}">Rig the easter egg: ${isRigged() ? 'on' : 'off'}</button>
    <div class="dev-hint">Ctrl+Shift+D to hide</div>`;
}

// Handle the panel's buttons through the timer service's dev commands.
async function onClick(app, event) {
  const button = event.target.closest('[data-dev]');
  if (!button) return;
  const action = button.dataset.dev;
  if (action === 'close') return close();
  if (action === 'speed') app.timer = await handleTimerCommand('setSpeed', Number(button.dataset.value));
  if (action === 'endNow') app.timer = await handleTimerCommand('endNow');
  if (action === 'rig') setRigged(!isRigged()); // every game is won, for live demos
  app.render();
  draw(app);
}

/** Keep panel in sync: opens for ?dev once allowed, closes after demo logout. */
export function refreshDevConsole(app) {
  if (!isAllowed(app)) setRigged(false); // never carries over to another account
  if (panel && !isAllowed(app)) return close();
  if (!panel && openWhenAllowed && isAllowed(app)) {
    openWhenAllowed = false;
    return open(app);
  }
  draw(app);
}
