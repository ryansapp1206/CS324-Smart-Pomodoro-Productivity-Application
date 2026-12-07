/* =====================================================================
   THEME EFFECTS
   Plays a theme's `effects` (transparent animated .webp clips) over the
   app, inside its frame. Clicks pass through, and any click or Escape ends the effect
   and its sound. Nothing plays when Reduce motion is on (in the app or the
   system). If the tab is in the background, a session-end effect waits
   until you come back, then plays again with its sound.
   effects: { event: { clips: [{ src, startAt?, duration, fit? }], shakeAt?: [ms] } }
   fit: how a wide clip fills the tall frame. Default: zoomed in to cover it,
        'tile': full width, repeated down the frame.
   ===================================================================== */

import { activeTheme } from '../core/theme-engine.js';
import { stopSound } from '../audio/player.js';
import { playSound } from '../services/sound.js';

const files = new Map(); // url → Promise of a Blob, so clips start without a delay
let layer = null; // the effect on screen now
let waiting = null; // the session-end event to play when the tab is visible again

function load(url) {
  if (!files.has(url)) {
    const file = fetch(url).then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.blob();
    });
    file.catch(() => files.delete(url)); // try again next time
    files.set(url, file);
  }
  return files.get(url);
}

function motionReduced() {
  return document.documentElement.dataset.reduceMotion === 'true' || matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Download the active theme's clips ahead of time. */
export async function preloadEffects() {
  const { effects } = activeTheme();
  if (!effects || typeof document === 'undefined' || motionReduced()) return;
  const urls = Object.values(effects).flatMap((effect) => effect.clips.map((clip) => clip.src));
  await Promise.allSettled(urls.map(load));
}

/** Play the active theme's effect for an event, if it has one. An effect that's already playing isn't interrupted. */
export async function playEffect(event) {
  const effect = activeTheme().effects?.[event];
  if (!effect || layer || motionReduced()) return;
  if (document.hidden) {
    if (event === 'sessionEnd' || event === 'setComplete') waiting = event;
    return;
  }

  const root = document.createElement('div');
  root.className = 'effects-layer';
  root.setAttribute('aria-hidden', 'true');
  layer = root;
  const urls = [];
  const timers = [];
  const later = (run, ms) => timers.push(setTimeout(run, ms));
  const finish = () => {
    timers.forEach(clearTimeout);
    document.removeEventListener('pointerdown', skip, true);
    document.removeEventListener('keydown', skip, true);
    root.remove();
    urls.forEach((url) => URL.revokeObjectURL(url));
    if (layer === root) layer = null;
  };

  const skip = (input) => {
    if (input.type === 'keydown' && input.key !== 'Escape') return;
    stopSound();
    finish();
  };

  let blobs;
  try {
    blobs = await Promise.all(effect.clips.map((clip) => load(clip.src)));
  } catch (error) {
    console.warn('[effects] could not load a clip', error);
    return finish();
  }

  document.addEventListener('pointerdown', skip, true);
  document.addEventListener('keydown', skip, true);
  document.getElementById('app').appendChild(root);
  effect.clips.forEach((clip, index) => {
    const image = document.createElement('div');
    image.className = clip.fit === 'tile' ? 'effect-clip tile' : 'effect-clip';
    image.style.zIndex = index;
    root.appendChild(image);
    later(() => {
      // A new address each time makes the animation start from its first frame.
      const url = URL.createObjectURL(blobs[index]);
      urls.push(url);
      image.style.backgroundImage = `url("${url}")`;
    }, clip.startAt || 0);
    later(() => image.remove(), (clip.startAt || 0) + clip.duration);
  });
  for (const at of effect.shakeAt || []) later(shake, at);
  later(finish, Math.max(...effect.clips.map((clip) => (clip.startAt || 0) + clip.duration)));
}

/** Shake the whole app once. */
export function shake() {
  const offsets = [0, -10, 9, -7, 5, -3, 0];
  document.getElementById('app').animate(
    offsets.map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? x / 2 : -x / 2}px)` })),
    { duration: 350 }
  );
}

if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden || !waiting) return;
    const event = waiting;
    waiting = null;
    stopSound(); // it may still be playing from when the session ended
    playSound(event);
    playEffect(event);
  });
}
