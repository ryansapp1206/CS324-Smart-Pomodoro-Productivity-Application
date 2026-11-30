/* Unit tests: streaks, achievements and the points balance (src/shop/progress.js).
   Everything is calculated from the account's tasks, sessions and purchases, so the tests
   build small accounts by hand. Dates use local time, the same as the app. */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS,
  REWARDS,
  UNLIMITED_GRANT,
  balanceOf,
  calculateProgress,
  calculateStreaks,
  unlockedAchievementIds,
} from '../../src/shop/progress.js';

// A focus session that started at `hour` o'clock (local time) on the given date.
const session = (month, day, hour = 12, id = `s_${month}_${day}_${hour}_${Math.random()}`) => ({
  id,
  startedAt: new Date(2026, month - 1, day, hour, 0).toISOString(),
  durationMinutes: 25,
  taskId: null,
});
const NOV_9 = new Date(2026, 10, 9, 15, 0); // a Monday afternoon, used as "today"

test('UT-22 streaks: consecutive days count, and the best streak is remembered', () => {
  const sessions = [session(11, 2), session(11, 3), session(11, 4), session(11, 6), session(11, 7), session(11, 8), session(11, 9)];
  const streaks = calculateStreaks(sessions, NOV_9);
  assert.equal(streaks.current, 4); // Nov 6-9
  assert.equal(streaks.best, 4); // Nov 2-4 was only 3
});

test('UT-23 streaks stay alive if you focused yesterday, and die after a missed day', () => {
  const sessions = [session(11, 7), session(11, 8)];
  assert.equal(calculateStreaks(sessions, NOV_9).current, 2); // not focused today yet, still alive
  assert.equal(calculateStreaks(sessions, new Date(2026, 10, 10, 9, 0)).current, 0); // a day was missed
  assert.equal(calculateStreaks(sessions, new Date(2026, 10, 10, 9, 0)).best, 2);
  assert.deepEqual(calculateStreaks([], NOV_9), { current: 0, best: 0 });
});

test('UT-24 several sessions on one day count as one streak day', () => {
  const sessions = [session(11, 8, 9), session(11, 8, 11), session(11, 8, 14), session(11, 9, 10)];
  assert.equal(calculateStreaks(sessions, NOV_9).current, 2);
});

test('UT-25 progress counters: totals, active days, busiest day, habits and weekends', () => {
  const sessions = [
    session(11, 2, 6), // Monday, early bird
    session(11, 2, 9),
    session(11, 2, 12),
    session(11, 2, 23), // night owl
    session(11, 7, 7), // Saturday, early bird
    session(11, 8, 22), // Sunday, night owl
    session(11, 8, 10),
  ];
  const progress = calculateProgress({ tasks: [{ completed: true }, { completed: false }], sessions }, NOV_9);
  assert.equal(progress.sessions, 7);
  assert.equal(progress.minutes, 175);
  assert.equal(progress.tasksDone, 1);
  assert.equal(progress.activeDays, 3);
  assert.equal(progress.bestDaySessions, 4);
  assert.equal(progress.earlyBird, 2);
  assert.equal(progress.nightOwl, 2);
  assert.equal(progress.weekendSessions, 3);
  assert.equal(progress.bestStreak, 2); // Nov 7 and 8
});

test('UT-26 achievements unlock exactly when their goal is reached', () => {
  const none = unlockedAchievementIds({ tasks: [], sessions: [] }, NOV_9);
  assert.equal(none.size, 0);

  const one = unlockedAchievementIds({ tasks: [], sessions: [session(11, 9)] }, NOV_9);
  assert.equal(one.has('s1'), true);
  assert.equal(one.has('s10'), false);

  const ten = Array.from({ length: 10 }, (_, i) => session(11, 9, 8 + (i % 10)));
  assert.equal(unlockedAchievementIds({ tasks: [], sessions: ten }, NOV_9).has('s10'), true);
});

test('UT-27 the achievement list is well formed (unique ids, positive goals, real tracks)', () => {
  const ids = ACHIEVEMENTS.map((achievement) => achievement.id);
  assert.equal(new Set(ids).size, ids.length, 'achievement ids must be unique');
  const tracks = calculateProgress({ tasks: [], sessions: [] }, NOV_9);
  for (const achievement of ACHIEVEMENTS) {
    assert.ok(achievement.goal > 0, `${achievement.id} needs a positive goal`);
    assert.equal(typeof tracks[achievement.track], 'number', `${achievement.id} uses an unknown track "${achievement.track}"`);
    assert.ok(achievement.icon, `${achievement.id} needs an icon`);
  }
});

test('UT-28 balance = earned − spent, never below zero', () => {
  const data = {
    tasks: [{ completed: true }, { completed: true }],
    sessions: [session(11, 9, 9), session(11, 9, 10), session(11, 9, 11)],
    purchases: [],
  };
  const unlocked = unlockedAchievementIds(data, NOV_9).size;
  const earned = 3 * REWARDS.focusSession + 2 * REWARDS.taskDone + unlocked * REWARDS.achievement;
  assert.equal(balanceOf(data, NOV_9), earned);

  const spent20 = { ...data, purchases: [{ itemId: 'theme:x', price: 20, purchasedAt: new Date().toISOString() }] };
  assert.equal(balanceOf(spent20, NOV_9), earned - 20);

  const overspent = { ...data, purchases: [{ itemId: 'theme:x', price: 100000, purchasedAt: new Date().toISOString() }] };
  assert.equal(balanceOf(overspent, NOV_9), 0);
});

test('UT-29 an account with the unlimited grant always shows the unlimited balance', () => {
  const data = { tasks: [], sessions: [], purchases: [{ itemId: UNLIMITED_GRANT, price: 0, purchasedAt: new Date().toISOString() }] };
  assert.equal(balanceOf(data, NOV_9), 9999);
});
