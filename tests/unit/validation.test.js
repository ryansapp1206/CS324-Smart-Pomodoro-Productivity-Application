/* Unit tests: input validation and data preparation (src/data/model.js).
   These are the rules the forms check on the client and the backend checks again
   before saving. Failures are DataErrors, so tests check the machine-readable `code`. */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS,
  DESCRIPTION_MAX,
  DISPLAY_NAME_MAX,
  PASSWORD_MIN,
  TITLE_MAX,
  filterSessionsByDays,
  isValidEmail,
  normalizeSettings,
  preparePurchase,
  prepareSession,
  prepareTask,
  sortByStart,
  validateSettings,
  validateSignUp,
} from '../../src/data/model.js';
import { shopItems } from '../../src/shop/catalog.js';
import { activeEcosystem } from '../../src/core/theme-engine.js';

test('UT-12 email validation accepts normal addresses and rejects malformed ones', () => {
  for (const good of ['a@b.co', 'first.last@school.edu', '  padded@example.com  ']) assert.equal(isValidEmail(good), true, good);
  for (const bad of ['', 'no-at-sign', 'a@b', '@b.com', 'a b@c.com', null, undefined]) assert.equal(isValidEmail(bad), false, String(bad));
});

test('UT-13 sign-up validation: email, password length and display-name length', () => {
  assert.throws(() => validateSignUp('nope', 'password123', ''), { code: 'invalid-email' });
  assert.throws(() => validateSignUp('a@b.co', 'x'.repeat(PASSWORD_MIN - 1), ''), { code: 'weak-password' });
  assert.throws(() => validateSignUp('a@b.co', 'password123', 'n'.repeat(DISPLAY_NAME_MAX + 1)), { code: 'invalid-name' });
  assert.doesNotThrow(() => validateSignUp('a@b.co', 'x'.repeat(PASSWORD_MIN), ''));
  assert.doesNotThrow(() => validateSignUp('a@b.co', 'password123', 'n'.repeat(DISPLAY_NAME_MAX)));
});

test('UT-14 timer-length settings must be whole numbers inside the allowed ranges', () => {
  const withFocus = (focus) => ({ durations: { ...DEFAULT_SETTINGS.durations, focus } });
  assert.doesNotThrow(() => validateSettings(withFocus(1)));
  assert.doesNotThrow(() => validateSettings(withFocus(120)));
  for (const bad of [0, 121, 1.5, -5, '25', NaN]) {
    assert.throws(() => validateSettings(withFocus(bad)), { code: 'invalid-duration' }, `focus = ${bad}`);
  }
  assert.throws(() => validateSettings({ durations: { ...DEFAULT_SETTINGS.durations, shortBreak: 61 } }), { code: 'invalid-duration' });
  assert.throws(() => validateSettings({ durations: { ...DEFAULT_SETTINGS.durations, longBreak: 91 } }), { code: 'invalid-duration' });
});

test('UT-15 normalizeSettings fills missing values and falls back on unknown ones', () => {
  const result = normalizeSettings({ durations: { focus: 30 }, accent: 'not-a-color' });
  assert.equal(result.durations.focus, 30);
  assert.equal(result.durations.shortBreak, DEFAULT_SETTINGS.durations.shortBreak);
  assert.equal(result.accent, DEFAULT_SETTINGS.accent);
  assert.equal(result.alertSound, true);
  assert.deepEqual(normalizeSettings(), normalizeSettings({}));
});

test('UT-16 task validation: a title is required and limited in length', () => {
  assert.throws(() => prepareTask({ title: '' }), { code: 'invalid-task' });
  assert.throws(() => prepareTask({ title: '   ' }), { code: 'invalid-task' });
  assert.throws(() => prepareTask({ title: 't'.repeat(TITLE_MAX + 1) }), { code: 'invalid-task' });
  assert.equal(prepareTask({ title: '  Write SRS  ' }).title, 'Write SRS');
  assert.equal(prepareTask({ title: 't'.repeat(TITLE_MAX) }).title.length, TITLE_MAX);
});

test('UT-17 task fields: bad priority and due date become null, long descriptions are cut', () => {
  const task = prepareTask({ title: 'x', priority: 'Urgent', dueDate: 'tomorrow', description: 'd'.repeat(DESCRIPTION_MAX + 50) });
  assert.equal(task.priority, null);
  assert.equal(task.dueDate, null);
  assert.equal(task.description.length, DESCRIPTION_MAX);
  const ok = prepareTask({ title: 'x', priority: 'High', dueDate: '2026-12-07' });
  assert.equal(ok.priority, 'High');
  assert.equal(ok.dueDate, '2026-12-07');
  assert.match(ok.id, /^t_/);
});

test('UT-18 completing a task stamps completedAt once; un-completing clears it', () => {
  const done = prepareTask({ title: 'x', completed: true });
  assert.equal(typeof done.completedAt, 'string');
  const resaved = prepareTask({ ...done, title: 'renamed' }, done);
  assert.equal(resaved.completedAt, done.completedAt); // original completion time is kept
  assert.equal(resaved.createdAt, done.createdAt);
  assert.equal(prepareTask({ ...done, completed: false }, done).completedAt, null);
});

test('UT-19 focus sessions are saved with a rounded duration of at least one minute', () => {
  assert.equal(prepareSession({ durationMinutes: 0 }).durationMinutes, 1);
  assert.equal(prepareSession({ durationMinutes: 'abc' }).durationMinutes, 1);
  assert.equal(prepareSession({ durationMinutes: 24.6 }).durationMinutes, 25);
  assert.equal(prepareSession({ id: 's_fixed', durationMinutes: 25 }).id, 's_fixed');
  assert.equal(prepareSession({ durationMinutes: 25 }).taskId, null);
});

test('UT-20 purchases are checked against the shop: item, price, ownership and balance', () => {
  const defaults = activeEcosystem().defaults;
  const free = shopItems('theme').find((item) => item.id === defaults.theme);
  const paid = shopItems('sound')
    .filter((item) => item.price > 0)
    .sort((a, b) => a.price - b.price)[0];
  assert.ok(paid, 'the shop should have at least one paid sound pack');
  const poor = { tasks: [], sessions: [], purchases: [] };

  assert.throws(() => preparePurchase('sound:no-such-pack', 10, poor), { code: 'invalid-item' });
  assert.throws(() => preparePurchase(`theme:${free.id}`, free.price, poor), { code: 'already-owned' });
  assert.throws(() => preparePurchase(`sound:${paid.id}`, paid.price - 1, poor), { code: 'invalid-item' }); // stale/edited price
  assert.throws(() => preparePurchase(`sound:${paid.id}`, paid.price, poor), { code: 'not-enough-balance' });

  const rich = {
    tasks: [],
    sessions: Array.from({ length: Math.ceil(paid.price / 10) }, (_, i) => ({
      id: `s${i}`,
      startedAt: new Date().toISOString(),
      durationMinutes: 25,
    })),
    purchases: [],
  };
  const saved = preparePurchase(`sound:${paid.id}`, paid.price, rich);
  assert.equal(saved.itemId, `sound:${paid.id}`);
  assert.equal(saved.price, paid.price);
});

test('UT-21 session helpers: sort oldest first and filter by recent days', () => {
  const day = (daysAgo) => ({ id: `s${daysAgo}`, startedAt: new Date(Date.now() - daysAgo * 86400000).toISOString() });
  const sessions = [day(1), day(10), day(3)];
  assert.deepEqual(
    sortByStart(sessions).map((s) => s.id),
    ['s10', 's3', 's1']
  );
  assert.deepEqual(
    filterSessionsByDays(sessions, 5)
      .map((s) => s.id)
      .sort(),
    ['s1', 's3']
  );
  assert.equal(filterSessionsByDays(sessions, undefined).length, 3);
});
