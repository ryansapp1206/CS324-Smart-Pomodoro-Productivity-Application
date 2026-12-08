/* Security tests: user text is escaped before it goes into the page. */

import test from 'node:test';
import assert from 'node:assert/strict';
import { tasksScreen } from '../../src/screens/tasks.js';

// The parts of the app object that the Tasks screen reads.
function appWith({ open = [], completed = [], filter = 'open' }) {
  return {
    timer: { taskId: null },
    ui: { taskFilter: filter, openMenuTaskId: open.length ? open[0].id : null },
    openTasksSorted: () => open,
    completedTasks: () => completed,
    sessionCounts: () => new Map(),
    settings: () => ({ taskSort: 'due' }),
  };
}

test('SEC-01: No XSS via task title or description', () => {
  const attack = '"><img src=x onerror=alert(1)>';
  const task = { id: 't_1', title: attack, description: attack, priority: 'High', dueDate: null, completed: false };
  const done = { ...task, completed: true, completedAt: '2026-12-01T12:00:00.000Z' };

  const openHtml = tasksScreen(appWith({ open: [task] }));
  const doneHtml = tasksScreen(appWith({ completed: [done], filter: 'completed' }));
  for (const html of [openHtml, doneHtml]) {
    assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'), 'the title is shown as text');
    assert.ok(!html.includes('<img src=x'), 'the title never becomes an HTML tag');
  }
});
