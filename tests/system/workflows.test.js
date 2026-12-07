/* System E2E Workflow Tests */
import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { storage, STORAGE_KEYS } from '../../src/core/storage.js';
import * as backend from '../../src/data/local-backend.js';
import * as rules from '../../src/timer/rules.js';
import { DEFAULT_SETTINGS } from '../../src/data/model.js';
import { calculateStreaks, calculateProgress, unlockedAchievementIds, balanceOf } from '../../src/shop/progress.js';
import { captureEmails, codeFromEmail } from '../helpers/emails.js';

async function clearStore() {
  await storage.remove(STORAGE_KEYS.auth);
  await storage.remove(STORAGE_KEYS.localStore);
  await storage.remove(STORAGE_KEYS.legacyMockCloud);
  await storage.remove(STORAGE_KEYS.passwordReset);
}

beforeEach(clearStore);

test('SYST-01: Full flow: Sign-up -> Task Create -> Focus Session', async () => {
  // In a real browser this would use Playwright/Puppeteer
  // For this environment, we verify the backend state matches the expected flow.
  await backend.signUp('syst01@example.com', 'password123', 'User One');
  const task = await backend.saveTask({ title: 'Focus task', priority: 'High' });
  let timer = rules.createIdleTimer();
  timer = rules.start(timer, { durations: { focus: 25 } });
  assert.equal(timer.status, 'running');
  const result = rules.finish(timer, { ...DEFAULT_SETTINGS, durations: { focus: 25, shortBreak: 5, longBreak: 15 } });
  await backend.recordSession({ ...result.session, taskId: task.id });
  const sessions = await backend.getSessions();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].taskId, task.id);
});

test('SYST-02: Login -> Task CRUD -> Settings Update', async () => {
  await backend.signUp('syst02@example.com', 'password123', 'User Two');
  await backend.signOut();
  await backend.signIn('syst02@example.com', 'password123');

  // Create tasks
  const t1 = await backend.saveTask({ title: 'Task A', priority: 'High' });
  const t2 = await backend.saveTask({ title: 'Task B', priority: 'Low' });
  let tasks = await backend.getTasks();
  assert.equal(tasks.length, 2);

  // Update one
  await backend.saveTask({ ...t1, title: 'Task A Updated', completed: true });
  tasks = await backend.getTasks();
  assert.equal(tasks.find(t => t.id === t1.id).title, 'Task A Updated');

  // Delete one
  await backend.deleteTask(t2.id);
  tasks = await backend.getTasks();
  assert.equal(tasks.length, 1);

  // Update settings
  const customDurations = { focus: 50, shortBreak: 10, longBreak: 30 };
  const settings = { ...DEFAULT_SETTINGS, durations: customDurations };
  await backend.saveSettings(settings);
  const loaded = await backend.getSettings();
  assert.deepEqual(loaded.durations, customDurations);
});

test('SYST-03: Sign-up -> Shop Purchase -> Apply Theme and Sound', async () => {
  await backend.signUp('syst03@example.com', 'password123', 'Shopper');
  // Earn balance by recording sessions (10 points each, need 100 for cheapest theme)
  for (let i = 0; i < 12; i++) {
    await backend.recordSession({ id: `s_${i}`, startedAt: new Date().toISOString(), durationMinutes: 25 });
  }
  // Purchase a theme (first paid theme in catalog)
  const { shopItems } = await import('../../src/shop/catalog.js');
  const paidThemes = shopItems('theme').filter(item => item.price > 0);
  const paidSounds = shopItems('sound').filter(item => item.price > 0);
  assert.ok(paidThemes.length > 0, 'should have paid themes');
  assert.ok(paidSounds.length > 0, 'should have paid sounds');

  // Find cheapest paid theme
  const cheapestTheme = paidThemes.reduce((a, b) => a.price < b.price ? a : b);
  // Buy cheapest theme
  await backend.purchase(`theme:${cheapestTheme.id}`, cheapestTheme.price);
  // Buy first paid sound
  await backend.purchase(`sound:${paidSounds[0].id}`, paidSounds[0].price);

  // Apply them in settings
  const settings = await backend.getSettings();
  settings.theme = cheapestTheme.id;
  settings.soundPack = paidSounds[0].id;
  await backend.saveSettings(settings);

  const loaded = await backend.getSettings();
  assert.equal(loaded.theme, cheapestTheme.id);
  assert.equal(loaded.soundPack, paidSounds[0].id);
});

test('SYST-04: Multi-device Sync - Import Another Device Snapshot', async () => {
  await backend.signUp('syst04@example.com', 'password123', 'Syncer');

  // Device A: create tasks and sessions
  await backend.saveTask({ title: 'Device A Task', priority: 'High' });
  await backend.recordSession({ id: 's_dev_a_1', startedAt: '2026-12-01T10:00:00Z', durationMinutes: 25 });
  await backend.saveSettings({ ...DEFAULT_SETTINGS, durations: { focus: 40, shortBreak: 8, longBreak: 20 } });

  // Export snapshot (simulate device A data)
  const deviceAData = await backend.exportSnapshot();

  // Simulate device B: sign up same account (in reality this would be signIn on another device)
  // For test, we'll import the snapshot into a fresh backend instance
  await clearStore();
  await backend.signUp('syst04@example.com', 'password123', 'Syncer');
  await backend.importSnapshot(deviceAData);

  // Verify merged state
  const tasks = await backend.getTasks();
  assert.equal(tasks.length, 1);
  assert.equal(tasks[0].title, 'Device A Task');

  const sessions = await backend.getSessions();
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].id, 's_dev_a_1');

  const settings = await backend.getSettings();
  assert.equal(settings.durations.focus, 40);
});

test('SYST-05: Streak Tracking Across Consecutive Days', async () => {
  await backend.signUp('syst05@example.com', 'password123', 'Streaker');

  const today = new Date();
  const yesterday = new Date(today.getTime() - 86400000);
  const twoDaysAgo = new Date(today.getTime() - 2 * 86400000);

  // Record sessions on 3 consecutive days
  await backend.recordSession({ id: 's1', startedAt: twoDaysAgo.toISOString(), durationMinutes: 25 });
  await backend.recordSession({ id: 's2', startedAt: yesterday.toISOString(), durationMinutes: 25 });
  await backend.recordSession({ id: 's3', startedAt: today.toISOString(), durationMinutes: 25 });

  const sessions = await backend.getSessions();
  const streak = calculateStreaks(sessions, today);
  assert.equal(streak.current, 3);
  assert.equal(streak.best, 3);
});

test('SYST-06: Achievement Unlock Flow', async () => {
  await backend.signUp('syst06@example.com', 'password123', 'Achiever');

  // Record 10 focus sessions to unlock "10 Focus Sessions" achievement
  for (let i = 0; i < 10; i++) {
    await backend.recordSession({ id: `s_ach_${i}`, startedAt: new Date().toISOString(), durationMinutes: 25 });
  }

  const accountData = {
    tasks: await backend.getTasks(),
    sessions: await backend.getSessions(),
    purchases: await backend.getPurchases(),
  };
  const unlocked = unlockedAchievementIds(accountData);
  assert.ok(unlocked.has('s10'), 'should unlock s10 achievement');
});

test('SYST-07: Timer Auto-Start Flow', async () => {
  await backend.signUp('syst07@example.com', 'password123', 'AutoStarter');

  const settings = { ...DEFAULT_SETTINGS, autoStart: true, durations: { focus: 25, shortBreak: 5, longBreak: 15 } };
  await backend.saveSettings(settings);

  let timer = rules.createIdleTimer();
  timer = rules.start(timer, settings);
  assert.equal(timer.status, 'running');

  // Finish focus session
  const result = rules.finish(timer, settings);
  assert.equal(result.autoStarted, true);
  assert.equal(result.timer.status, 'running');
  assert.equal(result.timer.mode, 'short');

  // Finish short break - should auto-start next focus
  const result2 = rules.finish(result.timer, settings);
  assert.equal(result2.autoStarted, true);
  assert.equal(result2.timer.status, 'running');
  assert.equal(result2.timer.mode, 'focus');
});

test('SYST-08: Password Reset Flow', async () => {
  await backend.signUp('syst08@example.com', 'oldPassword123', 'Resetter');

  // Sign out
  await backend.signOut();

  // Reset password with the code from the emailed link (EmailJS is stubbed, nothing is sent)
  const emails = captureEmails();
  try {
    await backend.resetPassword('syst08@example.com');
    assert.equal(emails.sent.length, 1);
    await backend.confirmPasswordReset(codeFromEmail(emails.sent[0]), 'newPassword456');
  } finally {
    emails.restore();
  }

  // Sign in with new password
  await backend.signIn('syst08@example.com', 'newPassword456');

  const user = await backend.getCurrentUser();
  assert.equal(user.email, 'syst08@example.com');
  assert.equal(user.displayName, 'Resetter');

  // Old password should fail
  await backend.signOut();
  await assert.rejects(
    backend.signIn('syst08@example.com', 'oldPassword123'),
    { code: 'invalid-credentials' }
  );
});

test('SYST-09: Profile Update Flow - Display Name', async () => {
  await backend.signUp('syst09@example.com', 'password123', 'OriginalName');

  // Update display name
  await backend.updateProfile({ displayName: 'New Display Name' });
  let user = await backend.getCurrentUser();
  assert.equal(user.displayName, 'New Display Name');

  // Verify auth storage updated
  const auth = await storage.get(STORAGE_KEYS.auth);
  assert.equal(auth.user.displayName, 'New Display Name');
});

test('SYST-10: Data Export/Import Round-trip', async () => {
  await backend.signUp('syst10@example.com', 'password123', 'Exporter');

  // Create rich data
  await backend.saveTask({ title: 'Export Task 1', priority: 'High' });
  await backend.saveTask({ title: 'Export Task 2', priority: 'Low' });
  await backend.recordSession({ id: 's_exp_1', startedAt: '2026-12-01T10:00:00Z', durationMinutes: 25 });
  await backend.recordSession({ id: 's_exp_2', startedAt: '2026-12-02T10:00:00Z', durationMinutes: 30 });

  const settings = await backend.getSettings();
  settings.durations = { focus: 45, shortBreak: 10, longBreak: 25 };
  await backend.saveSettings(settings);

  // Export
  const snapshot = await backend.exportSnapshot();

  // Verify snapshot structure
  assert.ok(snapshot.tasks);
  assert.ok(snapshot.sessions);
  assert.ok(snapshot.purchases);
  assert.ok(snapshot.settings);
  assert.ok(snapshot.profile);

  // Import into fresh state
  await clearStore();
  await backend.signUp('syst10@example.com', 'password123', 'Exporter');
  await backend.importSnapshot(snapshot);

  // Verify all data restored
  const tasks = await backend.getTasks();
  assert.equal(tasks.length, 2);

  const sessions = await backend.getSessions();
  assert.equal(sessions.length, 2);

  const savedSettings = await backend.getSettings();
  assert.equal(savedSettings.durations.focus, 45);
});