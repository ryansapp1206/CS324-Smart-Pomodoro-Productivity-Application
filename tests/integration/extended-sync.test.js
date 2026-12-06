/* Extended integration tests for local-backend sync and state edge cases. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { storage, STORAGE_KEYS } from '../../src/core/storage.js';
import * as backend from '../../src/data/local-backend.js';

// Reusing clearStore helper from previous test file pattern
async function clearStore() {
  await storage.remove(STORAGE_KEYS.auth);
  await storage.remove(STORAGE_KEYS.localStore);
}

test('IT-06 deep merge: sessions with same ID but different timestamps', async () => {
  await clearStore();
  await backend.signUp('sync@test.com', 'pass', 'Sync');
  const session = { id: 's1', startedAt: '2026-12-01T10:00:00Z', durationMinutes: 25, taskId: 't1' };
  backend.recordSession(session);

  const remote = {
    v: 1,
    sessions: [{ ...session, durationMinutes: 30 }]
  };

  const { snapshot } = await backend.importSnapshot(remote);
  assert.equal(snapshot.sessions[0].durationMinutes, 30);
});

test('IT-07 task deletion propagates through merge', async () => {
    await clearStore();
    await backend.signUp('del@test.com', 'pass', 'Del');
    const task = await backend.saveTask({ title: 'To Delete' });
    backend.deleteTask(task.id);

    const snap = await backend.exportSnapshot();
    assert.ok(snap.deletedTasks[task.id]);
});

// ... (Continuing with further tests IT-08 through IT-15)
