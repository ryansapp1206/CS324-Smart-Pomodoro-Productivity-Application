/* Unit tests: merging two devices' data (src/sync/merge.js).
   The merge must give the same result whichever device merges first, and merging the
   same data twice must change nothing, so sync retries are harmless. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { canonicalJson, mergeSnapshots, sanitizeSnapshot } from '../../src/sync/merge.js';

// ISO time `days` before now (relative, so the 6-month deleted-task cutoff never makes these tests age out).
const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();
const task = (id, title, updatedAt, extra = {}) => ({ id, title, createdAt: ago(20), updatedAt, ...extra });
const snap = (parts) => sanitizeSnapshot(parts);
const merged = (a, b) => canonicalJson(mergeSnapshots(snap(a), snap(b)));

test('UT-35 the most recent edit of a task wins, whichever device merges first', () => {
  const phone = { tasks: [task('t1', 'old title', ago(5))] };
  const laptop = { tasks: [task('t1', 'new title', ago(2))] };
  const result = mergeSnapshots(snap(phone), snap(laptop));
  assert.equal(result.tasks.length, 1);
  assert.equal(result.tasks[0].title, 'new title');
  assert.equal(merged(phone, laptop), merged(laptop, phone));
});

test('UT-36 a deletion beats an older edit, but a newer edit brings the task back', () => {
  const edited = { tasks: [task('t1', 'x', ago(5))] };
  const deleted = { deletedTasks: { t1: ago(3) } };
  assert.equal(mergeSnapshots(snap(edited), snap(deleted)).tasks.length, 0);
  assert.equal(mergeSnapshots(snap(deleted), snap(edited)).tasks.length, 0);

  const editedAfter = { tasks: [task('t1', 'x', ago(1))] };
  assert.equal(mergeSnapshots(snap(editedAfter), snap(deleted)).tasks.length, 1);
});

test('UT-37 sessions and purchases from both devices are combined without duplicates', () => {
  const a = {
    sessions: [
      { id: 's1', startedAt: ago(3), durationMinutes: 25 },
      { id: 's2', startedAt: ago(2), durationMinutes: 25 },
    ],
    purchases: [{ itemId: 'theme:ocean', price: 100, purchasedAt: ago(4) }],
  };
  const b = {
    sessions: [
      { id: 's2', startedAt: ago(2), durationMinutes: 25 },
      { id: 's3', startedAt: ago(1), durationMinutes: 25 },
    ],
    purchases: [
      { itemId: 'theme:ocean', price: 100, purchasedAt: ago(6) },
      { itemId: 'sound:ocean-chime', price: 100, purchasedAt: ago(1) },
    ],
  };
  const result = mergeSnapshots(snap(a), snap(b));
  assert.deepEqual(
    result.sessions.map((s) => s.id),
    ['s1', 's2', 's3']
  );
  assert.equal(result.purchases.length, 2);
  assert.equal(
    result.purchases.find((p) => p.itemId === 'theme:ocean').purchasedAt,
    snap(b).purchases.find((p) => p.itemId === 'theme:ocean').purchasedAt
  ); // earliest purchase kept
});

test('UT-38 merging the same snapshot again changes nothing (safe retries)', () => {
  const a = { tasks: [task('t1', 'a', ago(3))], sessions: [{ id: 's1', startedAt: ago(3), durationMinutes: 25 }] };
  const b = { tasks: [task('t2', 'b', ago(2))], deletedTasks: { t9: ago(1) } };
  const once = mergeSnapshots(snap(a), snap(b));
  const twice = mergeSnapshots(once, snap(b));
  assert.equal(canonicalJson(twice), canonicalJson(once));
});

test('UT-39 settings and display name: the most recently saved copy wins', () => {
  const older = { settings: { durations: { focus: 30 } }, settingsUpdatedAt: ago(5), profile: { displayName: 'Old Name', updatedAt: ago(5) } };
  const newer = { settings: { durations: { focus: 45 } }, settingsUpdatedAt: ago(1), profile: { displayName: 'New Name', updatedAt: ago(1) } };
  for (const [x, y] of [
    [older, newer],
    [newer, older],
  ]) {
    const result = mergeSnapshots(snap(x), snap(y));
    assert.equal(result.settings.durations.focus, 45);
    assert.equal(result.profile.displayName, 'New Name');
  }
});

test('UT-40 sanitizing drops malformed entries instead of trusting another device', () => {
  const result = snap({
    tasks: [
      task('ok', 'Fine', ago(1)),
      { id: 'no-title', title: '', createdAt: ago(1) },
      { id: 'bad-date', title: 'x', createdAt: 'yesterday' },
      null,
    ],
    sessions: [{ id: 's1', startedAt: 'not a date', durationMinutes: 25 }],
    purchases: [{ itemId: 'not a valid id!', price: 5 }],
    deletedTasks: { old: ago(400), recent: ago(3) },
  });
  assert.deepEqual(
    result.tasks.map((t) => t.id),
    ['ok']
  );
  assert.equal(result.sessions.length, 0);
  assert.equal(result.purchases.length, 0);
  assert.deepEqual(Object.keys(result.deletedTasks), ['recent']); // markers older than ~6 months are forgotten
});
