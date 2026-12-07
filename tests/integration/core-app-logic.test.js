/* Expanded integration tests for core app logic. */
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { storage, STORAGE_KEYS } from '../../src/core/storage.js';
import * as backend from '../../src/data/local-backend.js';
import * as rules from '../../src/timer/rules.js';

async function clearStore() {
  await storage.remove(STORAGE_KEYS.auth);
  await storage.remove(STORAGE_KEYS.localStore);
  await storage.remove(STORAGE_KEYS.legacyMockCloud);
}

beforeEach(clearStore);

test('IT-07 timer: start, pause, and resume transitions', async () => {
  let timer = rules.createIdleTimer();
  timer = rules.start(timer, { durations: { focus: 25 } });
  assert.equal(timer.status, 'running');
  timer = rules.pause(timer);
  assert.equal(timer.status, 'paused');
  timer = rules.resume(timer);
  assert.equal(timer.status, 'running');
});

test('IT-08 timer: mode switching resets timer', async () => {
  let timer = rules.createIdleTimer();
  timer = rules.start(timer, { durations: { focus: 25 } });
  timer = rules.reset(timer, 'shortBreak');
  assert.equal(timer.mode, 'shortBreak');
  assert.equal(timer.status, 'idle');
});

test('IT-09 settings: persistence of custom durations', async () => {
  await backend.signUp('settings@example.com', 'password123', 'Settings');
  const custom = { focus: 45, shortBreak: 10, longBreak: 20 };
  const settings = { ...backend.DEFAULT_SETTINGS, durations: custom };
  await backend.saveSettings(settings);
  const loaded = await backend.getSettings();
  assert.deepEqual(loaded.durations, custom);
});

test('IT-10 tasks: creation and deletion cycle', async () => {
  await backend.signUp('tasks@example.com', 'password123', 'TaskUser');
  const task = await backend.saveTask({ title: 'Task to be deleted', priority: 'High' });
  let tasks = await backend.getTasks();
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].title, 'Task to be deleted');

  await backend.deleteTask(task.id);
  tasks = await backend.getTasks();
  assert.equal(tasks.length, 0);
});

test('IT-11 sessions: deduplication by ID', async () => {
  await backend.signUp('sessions@example.com', 'password123', 'SessionUser');
  const session = { id: 's_dup', startedAt: '2026-12-01T10:00:00Z', durationMinutes: 25 };
  await backend.recordSession(session);
  // Record again with same ID but different data
  await backend.recordSession({ ...session, durationMinutes: 30 });

  const sessions = await backend.getSessions();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].durationMinutes, 30);
});

test('IT-12 profile: updating display name updates auth storage', async () => {
  await backend.signUp('profile@example.com', 'password123', 'OldName');
  await backend.updateProfile({ displayName: 'NewName' });

  const user = await backend.getCurrentUser();
  assert.equal(user.displayName, 'NewName');

  const auth = await storage.get(STORAGE_KEYS.auth);
  assert.equal(auth.user.displayName, 'NewName');
});

test('IT-13 timer: auto-start setting logic', async () => {
    const settings = {
      ...backend.DEFAULT_SETTINGS,
      durations: { focus: 25, shortBreak: 5, longBreak: 15 },
      autoStart: true
    };
    // Start a focus timer first
    let timer = rules.start(rules.createIdleTimer(), settings);
    assert.equal(timer.status, 'running');
    // Finish the session while autoStart is on
    const result = rules.finish(timer, settings);
    assert.equal(result.autoStarted, true);
    assert.equal(result.timer.status, 'running');
    // Verify it moved to short break and is running
    assert.equal(result.timer.mode, 'short');
    assert.equal(result.timer.status, 'running');
});
