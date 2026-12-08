/* Integration tests for rewards, purchases and snapshots through the public backend API. */

import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { storage, STORAGE_KEYS } from '../../src/core/storage.js';
import * as backend from '../../src/data/local-backend.js';
import { shopItems } from '../../src/shop/catalog.js';

async function clearStore() {
  await storage.remove(STORAGE_KEYS.auth);
  await storage.remove(STORAGE_KEYS.localStore);
  await storage.remove(STORAGE_KEYS.legacyMockCloud);
}

beforeEach(clearStore);

test('IT-05 recorded focus sessions earn enough balance to buy a catalog item once', async () => {
  await backend.signUp('shop@example.com', 'password123', 'Shopper');
  const item = shopItems('sound')
    .filter((candidate) => candidate.price > 0)
    .sort((a, b) => a.price - b.price)[0];
  assert.ok(item, 'a paid sound pack is required for this test');
  const sessionCount = Math.ceil(item.price / 10);
  for (let index = 0; index < sessionCount; index++) {
    await backend.recordSession({
      id: `s_it_05_${index}`,
      startedAt: `2026-11-${String(index + 1).padStart(2, '0')}T12:00:00.000Z`,
      durationMinutes: 25,
    });
  }

  const purchase = await backend.purchase(`sound:${item.id}`, item.price);
  assert.equal(purchase.itemId, `sound:${item.id}`);
  assert.deepEqual(
    (await backend.getPurchases()).map((saved) => saved.itemId),
    [`sound:${item.id}`]
  );
  await assert.rejects(backend.purchase(`sound:${item.id}`, item.price), { code: 'already-owned' });
});

test('IT-06 importing another device snapshot merges its task and session and is safe to retry', async () => {
  await backend.signUp('sync@example.com', 'password123', 'Sync');
  await backend.saveTask({ title: 'Local task' });
  const remote = {
    v: 1,
    profile: { displayName: 'Sync', updatedAt: '2026-11-29T10:00:00.000Z' },
    tasks: [
      {
        id: 't_remote',
        title: 'Remote task',
        description: '',
        priority: 'Medium',
        dueDate: null,
        completed: false,
        completedAt: null,
        createdAt: '2026-11-29T10:00:00.000Z',
        updatedAt: '2026-11-29T10:00:00.000Z',
      },
    ],
    deletedTasks: {},
    sessions: [{ id: 's_remote', startedAt: '2026-11-29T12:00:00.000Z', durationMinutes: 25, taskId: 't_remote' }],
    purchases: [],
    settings: { durations: { focus: 30 } },
    settingsUpdatedAt: '2026-11-29T10:00:00.000Z',
  };

  const firstImport = await backend.importSnapshot(remote);
  assert.equal(firstImport.changed, true);
  assert.deepEqual(
    (await backend.getTasks()).map((task) => task.id).sort(),
    ['t_remote', (await backend.getTasks()).find((task) => task.title === 'Local task').id].sort()
  );
  assert.deepEqual(
    (await backend.getSessions()).map((session) => session.id),
    ['s_remote']
  );
  assert.equal((await backend.getSettings()).durations.focus, 30);

  assert.equal((await backend.importSnapshot(remote)).changed, false);
  assert.equal((await backend.exportSnapshot()).sessions.filter((session) => session.id === 's_remote').length, 1);
});
