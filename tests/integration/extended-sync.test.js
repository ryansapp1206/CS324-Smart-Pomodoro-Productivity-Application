/* Extended integration tests for local-backend sync and state edge cases. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { storage, STORAGE_KEYS } from '../../src/core/storage.js';
import * as backend from '../../src/data/local-backend.js';

async function clearStore() {
  await storage.remove(STORAGE_KEYS.auth);
  await storage.remove(STORAGE_KEYS.localStore);
}

test('IT-06 session union: same ID from different device is kept if first', async () => {
  await clearStore();
  await backend.signUp('sync@test.com', 'password123', 'Sync');

  // Local session
  const session = { id: 's1', startedAt: '2026-12-01T10:00:00Z', durationMinutes: 25, taskId: 't1' };
  await backend.recordSession(session);

  // Remote session with same ID but different duration
  const remote = {
    v: 1,
    sessions: [{ ...session, durationMinutes: 30 }],
  };

  const { snapshot } = await backend.importSnapshot(remote);
  // Merging sessions is a union by ID; local exists, so remote with same ID is ignored.
  assert.equal(snapshot.sessions[0].durationMinutes, 25);
  assert.equal(snapshot.sessions.length, 1);
});

test('IT-07 task deletion propagates through merge', async () => {
  await clearStore();
  await backend.signUp('del@test.com', 'password123', 'Del');
  const task = await backend.saveTask({ title: 'To Delete' });
  await backend.deleteTask(task.id);

  const snap = await backend.exportSnapshot();
  assert.ok(snap.deletedTasks[task.id]);
});
