/* Unit tests: Pomodoro timer rules (src/timer/rules.js).
   The rules are plain functions of (timer, settings, now), so every test passes in
   a fixed `now` and checks the returned state. Nothing here touches the DOM. */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as rules from '../../src/timer/rules.js';
import { DEFAULT_SETTINGS } from '../../src/data/model.js';

const MIN = 60000;
const T0 = 1_700_000_000_000; // any fixed instant
const settings = () => structuredClone(DEFAULT_SETTINGS); // focus 25, short 5, long 15, autoStart off

test('UT-01 start: a focus session runs for the chosen length and ends at start + length', () => {
  const timer = rules.start(rules.createIdleTimer(), settings(), T0);
  assert.equal(timer.status, 'running');
  assert.equal(timer.sessionMinutes, 25);
  assert.equal(timer.endsAt, T0 + 25 * MIN);
  assert.equal(rules.remainingMs(timer, settings(), T0), 25 * MIN);
  assert.equal(rules.remainingMs(timer, settings(), T0 + 10 * MIN), 15 * MIN);
});

test('UT-02 isDue: only a running timer past its end time is due', () => {
  const timer = rules.start(rules.createIdleTimer(), settings(), T0);
  assert.equal(rules.isDue(timer, T0 + 25 * MIN - 1), false);
  assert.equal(rules.isDue(timer, T0 + 25 * MIN), true);
  assert.equal(rules.isDue(rules.createIdleTimer(), T0 + 99 * MIN), false); // idle never finishes
});

test('UT-03 pause and resume: time left is frozen while paused and restored on resume', () => {
  const running = rules.start(rules.createIdleTimer(), settings(), T0);
  const paused = rules.pause(running, T0 + 10 * MIN);
  assert.equal(paused.status, 'paused');
  assert.equal(paused.pausedRemainingMs, 15 * MIN);
  // An hour later the paused timer still shows 15 minutes.
  assert.equal(rules.remainingMs(paused, settings(), T0 + 70 * MIN), 15 * MIN);
  const resumed = rules.resume(paused, T0 + 70 * MIN);
  assert.equal(resumed.status, 'running');
  assert.equal(resumed.endsAt, T0 + 85 * MIN);
});

test('UT-04 pause/resume are no-ops in the wrong state', () => {
  const idle = rules.createIdleTimer();
  const running = rules.start(idle, settings(), T0);
  assert.equal(rules.pause(idle, T0), idle);
  assert.equal(rules.resume(running, T0), running);
});

test('UT-05 changing settings mid-session does not change the running session', () => {
  const running = rules.start(rules.createIdleTimer(), settings(), T0);
  const edited = settings();
  edited.durations.focus = 50;
  assert.equal(rules.remainingMs(running, edited, T0 + 5 * MIN), 20 * MIN);
  assert.equal(rules.totalMs(running, edited), 25 * MIN);
  // An idle timer, however, shows the new length.
  assert.equal(rules.totalMs(rules.createIdleTimer(), edited), 50 * MIN);
});

test('UT-06 finishing a focus session saves it (with a stable id) and moves to a short break', () => {
  const running = rules.start(rules.createIdleTimer(), settings(), T0);
  const first = rules.finish(running, settings(), T0 + 25 * MIN);
  assert.equal(first.finishedMode, 'focus');
  assert.equal(first.nextMode, 'short');
  assert.equal(first.timer.completedInCycle, 1);
  assert.equal(first.timer.status, 'idle');
  assert.equal(first.session.durationMinutes, 25);
  assert.equal(first.session.startedAt, new Date(T0).toISOString());
  // Finishing the same session twice yields the same id, so a retry can't double count.
  const again = rules.finish(running, settings(), T0 + 26 * MIN);
  assert.equal(again.session.id, first.session.id);
});

test('UT-07 long-break rule: every 4th focus session leads to a long break, which resets the cycle', () => {
  let timer = rules.createIdleTimer();
  let now = T0;
  const nextModes = [];
  for (let i = 1; i <= 4; i++) {
    timer = rules.start(timer, settings(), now);
    now += 25 * MIN;
    let result = rules.finish(timer, settings(), now);
    nextModes.push(result.nextMode);
    timer = result.timer;
    if (i < 4) {
      timer = rules.start(timer, settings(), now); // the short break
      now += 5 * MIN;
      result = rules.finish(timer, settings(), now);
      nextModes.push(result.nextMode);
      timer = result.timer;
    }
  }
  assert.deepEqual(nextModes, ['short', 'focus', 'short', 'focus', 'short', 'focus', 'long']);
  assert.equal(timer.completedInCycle, 4);

  timer = rules.start(timer, settings(), now); // the long break
  assert.equal(timer.sessionMinutes, 15);
  const afterLong = rules.finish(timer, settings(), now + 15 * MIN);
  assert.equal(afterLong.nextMode, 'focus');
  assert.equal(afterLong.timer.completedInCycle, 0);
  assert.equal(afterLong.session, null); // breaks are not saved as focus sessions
  assert.equal(afterLong.timer.justFinishedBreak, true);
});

test('UT-08 nextModeAfter: breaks go back to focus; focus goes long only at 4', () => {
  assert.equal(rules.nextModeAfter('short', 2), 'focus');
  assert.equal(rules.nextModeAfter('long', 0), 'focus');
  assert.equal(rules.nextModeAfter('focus', 3), 'short');
  assert.equal(rules.nextModeAfter('focus', 4), 'long');
});

test('UT-09 auto-start: the next session starts by itself only when the setting is on', () => {
  const running = rules.start(rules.createIdleTimer(), settings(), T0);
  const off = rules.finish(running, settings(), T0 + 25 * MIN);
  assert.equal(off.timer.status, 'idle');
  assert.equal(off.autoStarted, false);

  const auto = settings();
  auto.autoStart = true;
  const on = rules.finish(running, auto, T0 + 25 * MIN);
  assert.equal(on.timer.status, 'running');
  assert.equal(on.timer.mode, 'short');
  assert.equal(on.autoStarted, true);
});

test('UT-10 stop returns to an idle focus session without saving anything', () => {
  const running = rules.start(rules.createIdleTimer(), settings(), T0);
  const stopped = rules.stop(rules.pause(running, T0 + 5 * MIN));
  assert.equal(stopped.status, 'idle');
  assert.equal(stopped.mode, 'focus');
});

test('UT-11 dev speed: a sped-up session ends sooner but keeps the same time left', () => {
  const running = rules.start(rules.createIdleTimer(), settings(), T0);
  const fast = rules.setSpeed(running, 60, T0 + 5 * MIN); // 20 minutes left
  assert.equal(rules.remainingMs(fast, settings(), T0 + 5 * MIN), 20 * MIN);
  assert.equal(fast.endsAt, T0 + 5 * MIN + (20 * MIN) / 60);
});

// Runs four focus sessions (with short breaks between), ending on an idle long break.
function timerAtLongBreak() {
  let timer = rules.createIdleTimer();
  for (let i = 1; i <= 4; i++) {
    timer = rules.finish(rules.start(timer, settings(), T0), settings(), T0 + 25 * MIN).timer;
    if (i < 4) timer = rules.finish(rules.start(timer, settings(), T0), settings(), T0 + 5 * MIN).timer;
  }
  assert.equal(timer.mode, 'long');
  return timer;
}

// Finishes focus sessions one after another, stopping every break, and lists the break each one led to.
function breaksAfter(timer, sessions) {
  const breaks = [];
  for (let i = 0; i < sessions; i++) {
    const result = rules.finish(rules.start(timer, settings(), T0), settings(), T0 + 25 * MIN);
    breaks.push(result.nextMode);
    timer = rules.stop(result.timer);
  }
  return breaks;
}

test('UT-49 stopping the long break starts a new cycle, so the next long break is 4 sessions later', () => {
  const stopped = rules.stop(rules.start(timerAtLongBreak(), settings(), T0));
  assert.equal(stopped.mode, 'focus');
  assert.equal(stopped.completedInCycle, 0);
  assert.deepEqual(breaksAfter(stopped, 8), ['short', 'short', 'short', 'long', 'short', 'short', 'short', 'long']);
});

test('UT-50 skipping the long break starts a new cycle too', () => {
  // Switched straight to Focus.
  assert.deepEqual(breaksAfter(rules.reset(timerAtLongBreak(), 'focus'), 4), ['short', 'short', 'short', 'long']);
  // Took a short break in place of the long one.
  const shortBreak = rules.start(rules.reset(timerAtLongBreak(), 'short'), settings(), T0);
  const afterShort = rules.finish(shortBreak, settings(), T0 + 5 * MIN).timer;
  assert.equal(afterShort.completedInCycle, 0);
  // A timer saved at 4 by an older version recovers.
  assert.deepEqual(breaksAfter({ ...rules.createIdleTimer(), completedInCycle: 4 }, 4), ['short', 'short', 'short', 'long']);
});

test('UT-51 stopping or resetting a focus session or short break keeps the cycle count', () => {
  const afterTwo = { ...rules.createIdleTimer(), completedInCycle: 2 };
  assert.equal(rules.stop(rules.start(afterTwo, settings(), T0)).completedInCycle, 2);
  assert.equal(rules.reset(rules.start(afterTwo, settings(), T0)).completedInCycle, 2);
  assert.equal(rules.stop({ ...afterTwo, mode: 'short' }).completedInCycle, 2);
  // Resetting the long break itself keeps the long break.
  const resetLong = rules.reset(rules.start(timerAtLongBreak(), settings(), T0));
  assert.equal(resetLong.mode, 'long');
  assert.equal(resetLong.completedInCycle, 4);
});
