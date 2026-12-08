/* Unit tests: the Space shortcut for the timer (src/app/shortcuts.js). */

import test from 'node:test';
import assert from 'node:assert/strict';
import { timerActionForSpace } from '../../src/app/shortcuts.js';

// The Timer screen, signed in and loaded, with an idle timer and nothing open.
const view = (changes = {}) => ({ signedIn: true, screen: 'main', tab: 'timer', loadState: 'ready', layer: false, status: 'idle', ...changes });

test('UT-52 Space starts an idle timer, pauses a running one and resumes a paused one', () => {
  assert.equal(timerActionForSpace(view({ status: 'idle' }), false), 'startTimer');
  assert.equal(timerActionForSpace(view({ status: 'running' }), false), 'pauseTimer');
  assert.equal(timerActionForSpace(view({ status: 'paused' }), false), 'resumeTimer');
});

test('UT-53 Space does nothing while a button or field has focus, so it keeps its own job there', () => {
  assert.equal(timerActionForSpace(view(), true), null);
});

test('UT-54 Space does nothing off the Timer screen, signed out, still loading, or with a dialog open', () => {
  assert.equal(timerActionForSpace(view({ tab: 'tasks' }), false), null);
  assert.equal(timerActionForSpace(view({ screen: 'profile' }), false), null);
  assert.equal(timerActionForSpace(view({ signedIn: false }), false), null);
  assert.equal(timerActionForSpace(view({ loadState: 'loading' }), false), null);
  assert.equal(timerActionForSpace(view({ layer: true }), false), null);
  assert.equal(timerActionForSpace(view({ status: 'unknown' }), false), null);
});
