/* Unit tests: small helpers (src/core/utils.js) used by every screen. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { daysUntil, escapeHtml, formatClock, formatDuration, fromDayKey, getByPath, setByPath, startOfDay, toDayKey } from '../../src/core/utils.js';

test('UT-30 formatClock shows mm:ss and rounds up so it never hits 00:00 early', () => {
  assert.equal(formatClock(25 * 60000), '25:00');
  assert.equal(formatClock(61000), '01:01');
  assert.equal(formatClock(1), '00:01');
  assert.equal(formatClock(59001), '01:00');
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(-5000), '00:00');
});

test('UT-31 formatDuration writes minutes and hours', () => {
  assert.equal(formatDuration(40), '40m');
  assert.equal(formatDuration(95), '1h 35m');
  assert.equal(formatDuration(120), '2h');
  assert.equal(formatDuration(0), '0m');
});

test('UT-32 day keys round-trip and day math is whole days', () => {
  assert.equal(toDayKey(new Date(2026, 11, 7, 23, 59)), '2026-12-07');
  const back = fromDayKey('2026-12-07');
  assert.equal(back.getFullYear(), 2026);
  assert.equal(back.getMonth(), 11);
  assert.equal(back.getDate(), 7);
  assert.equal(back.getHours(), 0); // local midnight, not UTC
  const today = startOfDay();
  assert.equal(daysUntil(toDayKey(today)), 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  assert.equal(daysUntil(toDayKey(tomorrow)), 1);
});

test('UT-33 escapeHtml neutralises markup so user text cannot inject HTML', () => {
  assert.equal(escapeHtml('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(escapeHtml("Tom & Jerry's"), 'Tom &amp; Jerry&#39;s');
  assert.equal(escapeHtml(null), '');
});

test('UT-34 getByPath and setByPath read and write nested values', () => {
  const object = { a: { b: 1 } };
  assert.equal(getByPath(object, 'a.b'), 1);
  assert.equal(getByPath(object, 'a.x.y'), undefined);
  setByPath(object, 'c.d.e', 5);
  assert.equal(object.c.d.e, 5);
});
