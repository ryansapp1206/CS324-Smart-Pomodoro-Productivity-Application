/* =====================================================================
   SCREEN: TASKS   (requirements 3.1–3.5)
   Open / Completed lists, sorting, complete / reopen, the row menu
   (Edit, Focus on this, Delete). The create/edit form is task-form.js.
   ===================================================================== */

import { escapeHtml, formatDate, nowIso } from '../core/utils.js';
import { icon } from '../core/icons.js';
import { t, decoration } from '../core/theme-engine.js';
import * as data from '../data/index.js';
import { REWARDS } from '../shop/progress.js';
import { saveChange } from '../app/saving.js';
import { shareSettings } from '../app/account.js';
import { sendTimerCommand } from '../app/timer-client.js';
import { playSound } from '../services/sound.js';
import { actionButton, completeTaskButton, segmentButton, sessionCountBadge, taskMeta } from '../ui/components.js';
import { openTaskForm } from './task-form.js';

/* ------------------------------ Rows ------------------------------ */

/**
 * One open task: title, description, details, the Complete button and the "more" menu.
 */
function openTaskRow(app, task, sessionCount) {
  const isCurrent = app.timer.taskId === task.id;
  const menuOpen = app.ui.openMenuTaskId === task.id;
  const menuItem = (action, iconName, label, className = '') =>
    actionButton(action, label, { arg: task.id, className: 'mi ' + className, icon: iconName, attributes: 'role="menuitem"' });
  const menu = menuOpen
    ? `<div class="menu" role="menu">
         ${menuItem('editTask', 'edit', t('tasks.edit'))}
         ${menuItem('focusOnTask', 'target', t('tasks.focus'))}
         ${menuItem('deleteTask', 'trash', t('tasks.delete'), 'danger')}
       </div>`
    : '';

  return `
    <li class="task${isCurrent ? ' is-current' : ''}">
      <div class="task-main">
        <div class="task-title">${escapeHtml(task.title)}</div>
        ${task.description ? `<div class="task-desc">${escapeHtml(task.description)}</div>` : ''}
        ${taskMeta(task, sessionCount, isCurrent)}
      </div>
      ${completeTaskButton(task)}
      <div class="menu-wrap">
        ${actionButton('toggleTaskMenu', '', {
          arg: task.id,
          className: 'icon-btn',
          icon: 'more',
          ariaLabel: t('tasks.more', { title: task.title }),
          attributes: `aria-haspopup="menu" aria-expanded="${menuOpen}"`,
        })}
        ${menu}
      </div>
    </li>`;
}

// One completed task: checked box, completion date, session count and Reopen.
function completedTaskRow(task, sessionCount) {
  return `
    <li class="task done">
      <button type="button" class="check" role="checkbox" aria-checked="true"
        data-action="reopenTask" data-arg="${task.id}" data-focus-id="check:${task.id}"
        aria-label="${t('tasks.reopenLabel', { title: task.title })}"><span class="box">${icon('check')}</span></button>
      <div class="task-main">
        <div class="task-title">${escapeHtml(task.title)}</div>
        <div class="task-meta">
          <span>${t('tasks.completedOn', { date: formatDate(task.completedAt) })}</span>${sessionCountBadge(sessionCount)}
        </div>
      </div>
      ${actionButton('reopenTask', t('tasks.reopen'), {
        arg: task.id,
        className: 'btn btn-sm btn-ghost',
        ariaLabel: t('tasks.reopenLabel', { title: task.title }),
      })}
    </li>`;
}

/* ------------------------------ Screen ------------------------------ */

// The Tasks tab: Open / Completed switch, add button, sort menu and the list (or an empty state).
export function tasksScreen(app) {
  const openTasks = app.openTasksSorted();
  const doneTasks = app.completedTasks();
  const counts = app.sessionCounts();
  const filter = app.ui.taskFilter;

  const header = `
    <div class="tasks-top">
      <div class="seg" role="group" aria-label="${t('tasks.view')}">
        ${segmentButton('setTaskFilter', 'open', `${t('tasks.open')} (${openTasks.length})`, filter === 'open')}
        ${segmentButton('setTaskFilter', 'completed', `${t('tasks.completed')} (${doneTasks.length})`, filter === 'completed')}
      </div>
      ${actionButton('newTask', t('tasks.add'), { className: 'btn btn-primary btn-sm', icon: 'plus' })}
    </div>`;

  if (filter === 'completed') {
    if (!doneTasks.length) {
      return `${header}
        <div class="empty"><div class="empty-icon" aria-hidden="true">${icon('check')}</div><p>${t('tasks.emptyDone')}</p></div>`;
    }
    return `${header}<ul class="task-list">${doneTasks.map((task) => completedTaskRow(task, counts.get(task.id))).join('')}</ul>`;
  }

  if (!openTasks.length) {
    return `${header}
      <div class="empty">
        ${decoration('empty-state-art')}
        <div class="empty-icon" aria-hidden="true">${icon('list')}</div>
        <p>${t('tasks.empty')}</p>
        ${actionButton('newTask', t('tasks.add'), { className: 'btn btn-primary', icon: 'plus', focusId: 'newTask:empty' })}
      </div>`;
  }

  const sortBy = app.settings().taskSort;
  const sortMenu = `
    <div class="sort-row">
      <label for="app-sort">${t('sort.label')}</label>
      <select id="app-sort" class="select" data-live="taskSort" data-focus-id="taskSort">
        <option value="due" ${sortBy === 'due' ? 'selected' : ''}>${t('sort.due')}</option>
        <option value="priority" ${sortBy === 'priority' ? 'selected' : ''}>${t('sort.priority')}</option>
      </select>
    </div>`;
  return `${header}${sortMenu}<ul class="task-list">${openTasks.map((task) => openTaskRow(app, task, counts.get(task.id))).join('')}</ul>`;
}

/* ------------------------------ Saving ------------------------------ */

/** The sort order is part of the account settings, so it's saved straight away. */
export function saveTaskSort(app, sortBy) {
  // Kept so a failed save can put the old sort back.
  const previous = app.settings().taskSort;
  const settings = { ...app.settings(), taskSort: sortBy };
  return saveChange(app, {
    apply: () => (app.data.settings = settings),
    revert: () => (app.data.settings = { ...app.settings(), taskSort: previous }),
    remote: async () => {
      app.data.settings = await data.saveSettings(settings);
      await shareSettings(app.data.settings);
    },
  });
}

/** Replace one task in the local list (after a save, or to undo a failed one). */
function putTask(app, task) {
  app.data.tasks = app.data.tasks.map((existing) => (existing.id === task.id ? task : existing));
}

/** Save a changed copy of a task: shown at once, undone if the save fails. */
function updateTask(app, original, changes) {
  const updated = { ...original, ...changes };
  return saveChange(app, {
    apply: () => putTask(app, updated),
    revert: () => putTask(app, original),
    remote: async () => putTask(app, await data.saveTask(updated)),
  });
}

/* ------------------------------ Actions ------------------------------ */

// Button handlers for the Tasks tab.
export const actions = {
  // Show open or completed tasks.
  setTaskFilter(app, filter) {
    app.ui.taskFilter = filter;
    app.ui.openMenuTaskId = null;
    app.ui.focusAfterRender = 'setTaskFilter:' + filter;
    app.render();
  },
  // Open the empty task form; focus returns to the button that opened it.
  newTask(app, arg, element) {
    openTaskForm(app, null, element ? element.dataset.focusId : 'newTask:');
  },
  // Open the task form filled in with this task.
  editTask(app, taskId) {
    openTaskForm(app, app.findTask(taskId), 'toggleTaskMenu:' + taskId);
  },
  // Link this task to the timer and go to the Timer tab.
  focusOnTask(app, taskId) {
    app.ui.openMenuTaskId = null;
    sendTimerCommand(app, 'setTask', taskId);
    app.navigate('timer');
  },
  // Open or close a row's menu, moving focus into it (or back to its button).
  toggleTaskMenu(app, taskId) {
    app.ui.openMenuTaskId = app.ui.openMenuTaskId === taskId ? null : taskId;
    app.ui.focusAfterRender = app.ui.openMenuTaskId ? 'editTask:' + taskId : 'toggleTaskMenu:' + taskId;
    app.render();
  },

  /**
   * Delete after confirming. The task disappears at once and is put back at the
   * same position if the delete fails. Unlinks it from the timer if it was linked.
   */
  deleteTask(app, taskId) {
    const task = app.findTask(taskId);
    app.ui.openMenuTaskId = null;
    app.askConfirm({
      title: t('tasks.del.title', { title: task.title }),
      body: t('tasks.del.body'),
      confirmLabel: t('tasks.delete'),
      danger: true,
      onConfirm: async () => {
        const index = app.data.tasks.indexOf(task);
        app.ui.focusAfterRender = 'newTask:';
        const result = await saveChange(app, {
          apply: () => (app.data.tasks = app.data.tasks.filter((other) => other.id !== taskId)),
          revert: () => app.data.tasks.splice(index, 0, task),
          remote: () => data.deleteTask(taskId),
        });
        if (!result.ok) return;
        if (app.timer.taskId === taskId) sendTimerCommand(app, 'setTask', null);
        app.toast(t('tasks.deletedToast'));
      },
    });
  },

  // Mark a task done from the Tasks or Timer tab (+ toast with Undo, sound, any new achievements).
  // Unlinks it from the timer, which keeps running.
  async completeTask(app, taskId) {
    const task = app.findTask(taskId);
    if (!task || task.completed) return; // e.g. a double click
    const wasCurrent = app.timer.taskId === taskId;
    const achievementsBefore = app.achievementIds();

    // Move focus to the neighbouring task so keyboard users don't lose their place.
    const openTasks = app.openTasksSorted();
    const index = openTasks.findIndex((candidate) => candidate.id === taskId);
    const neighbour = openTasks[index + 1] || openTasks[index - 1];
    if (app.ui.tab === 'timer') app.ui.focusAfterRender = 'openTaskPicker:';
    else app.ui.focusAfterRender = neighbour ? 'completeTask:' + neighbour.id : 'newTask:';

    const result = await updateTask(app, task, { completed: true, completedAt: nowIso() });
    if (!result.ok) return;
    if (wasCurrent) sendTimerCommand(app, 'setTask', null);
    playSound('smallWin');
    const message = `${t('tasks.doneToast', { title: task.title })} ${t('currency.earned', { n: REWARDS.taskDone })}`;
    app.toast(message, 'success', 'check', { name: 'undoComplete', arg: `${taskId}:${wasCurrent ? 'current' : ''}`, label: t('tasks.undo') });
    app.celebrateNewAchievements(achievementsBefore);
  },

  // Undo in the "done" toast. arg = '<task id>:current' if the task was linked to the timer.
  async undoComplete(app, arg) {
    const [taskId, wasCurrent] = arg.split(':');
    app.toasts = app.toasts.filter((toast) => toast.action?.arg !== arg);
    app.renderToasts();
    const task = app.findTask(taskId);
    if (!task || !task.completed) return;
    const result = await updateTask(app, task, { completed: false, completedAt: null });
    if (!result.ok) return;
    // Link it to the timer again, unless another task was picked meanwhile.
    if (wasCurrent && !app.timer.taskId) sendTimerCommand(app, 'setTask', taskId);
    app.toast(t('tasks.reopenedToast', { title: task.title }));
  },

  // Move a completed task back to the open list.
  async reopenTask(app, taskId) {
    const task = app.findTask(taskId);
    app.ui.focusAfterRender = 'setTaskFilter:completed';
    const result = await updateTask(app, task, { completed: false, completedAt: null });
    if (result.ok) app.toast(t('tasks.reopenedToast', { title: task.title }));
  },
};

// The sort <select> saves as soon as it changes.
export const liveUpdates = {
  taskSort(app, value) {
    app.ui.focusAfterRender = 'taskSort';
    saveTaskSort(app, value);
  },
};
