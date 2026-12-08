/* Integration tests for the local backend. These exercise account storage,
   authentication and saved data together, using the Node memory-storage fallback. */

import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { storage, STORAGE_KEYS } from '../../src/core/storage.js';
import * as backend from '../../src/data/local-backend.js';
import { captureEmails, codeFromEmail } from '../helpers/emails.js';

async function clearStore() {
  await storage.remove(STORAGE_KEYS.auth);
  await storage.remove(STORAGE_KEYS.localStore);
  await storage.remove(STORAGE_KEYS.legacyMockCloud);
  await storage.remove(STORAGE_KEYS.passwordReset);
}

beforeEach(clearStore);

test('IT-01 register, save data, sign out and sign in restores the same account', async () => {
  const user = await backend.signUp('  sam@example.com ', 'password123', 'Sam');
  assert.equal(user.email, 'sam@example.com');

  const task = await backend.saveTask({ title: 'Write test report', priority: 'High' });
  await backend.recordSession({ id: 's_it_01', startedAt: '2026-11-30T12:00:00.000Z', durationMinutes: 25, taskId: task.id });
  await backend.signOut();
  assert.equal(await backend.getCurrentUser(), null);

  const signedIn = await backend.signIn('SAM@example.com', 'password123');
  assert.equal(signedIn.id, user.id);
  assert.deepEqual(
    (await backend.getTasks()).map((saved) => saved.title),
    ['Write test report']
  );
  assert.deepEqual(
    (await backend.getSessions()).map((saved) => saved.id),
    ['s_it_01']
  );
});

test('IT-02 password reset rejects the old password and accepts the replacement', async () => {
  const emails = captureEmails();
  try {
    await backend.signUp('reset@example.com', 'password123', 'Reset');
    await backend.signOut();
    await backend.resetPassword('reset@example.com');
    assert.equal(emails.sent.length, 1);
    await backend.confirmPasswordReset(codeFromEmail(emails.sent[0]), 'new-password-456');

    await assert.rejects(backend.signIn('reset@example.com', 'password123'), { code: 'invalid-credentials' });
    assert.equal((await backend.signIn('reset@example.com', 'new-password-456')).displayName, 'Reset');
  } finally {
    emails.restore();
  }
});

test('IT-03 invalid registration and unauthenticated data access are rejected', async () => {
  await assert.rejects(backend.signUp('not-an-email', 'password123', 'Name'), { code: 'invalid-email' });
  await assert.rejects(backend.getTasks(), { code: 'signed-out' });
  await assert.rejects(backend.resetPassword('not-an-email'), { code: 'invalid-email' });
});

test('IT-04 separate accounts cannot see each other’s saved tasks', async () => {
  await backend.signUp('first@example.com', 'password123', 'First');
  await backend.saveTask({ title: 'Private to first' });
  await backend.signOut();

  await backend.signUp('second@example.com', 'password123', 'Second');
  assert.equal((await backend.getTasks()).length, 0);
  await backend.signOut();

  await backend.signIn('first@example.com', 'password123');
  assert.deepEqual(
    (await backend.getTasks()).map((task) => task.title),
    ['Private to first']
  );
});
