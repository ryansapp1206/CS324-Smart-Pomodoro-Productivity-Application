/* Alpha Wolf: midnight blues and a full moon. Dark theme.
   Uses the brainrot wording from ../../copy.js with a few lines of its own. */

import { SHARED_TOKENS } from '../../../shared.js';

export default {
  id: 'alpha-wolf',
  name: 'Alpha Wolf',
  description: 'Midnight blues and a full moon. Lone-wolf focus.',
  appearance: 'dark',
  price: 300,

  tokens: {
    ...SHARED_TOKENS,
    scheme: 'dark',
    // Surfaces and text
    bg: '#0b1426',
    surface: '#15233f',
    'surface-raised': '#1c2e4f',
    'surface-sunken': '#08101f',
    border: '#27395c',
    'border-strong': '#6f88b5',
    text: '#e8edf7',
    'text-muted': '#9fb4d9',
    // Brand and states (moonlit blue)
    primary: '#8fb0f0',
    'on-primary': '#0b1426',
    'focus-ring': '#c4d4f5',
    success: '#5bd68a',
    'success-bg': '#13321f',
    warning: '#f5c451',
    'warning-bg': '#3a2e10',
    danger: '#ff8a80',
    'danger-bg': '#3d1a18',
    'on-danger': '#1b0b08',
    info: '#9fc0ff',
    'info-bg': '#14284a',
    // Timer modes
    'mode-focus': '#8fb0f0',
    'mode-short': '#7fd6c8',
    'mode-long': '#c4b5fd',
    'on-mode': '#0b1426',
    // Task priorities
    'priority-high': '#ff8a80',
    'priority-high-bg': '#3d1a18',
    'priority-medium': '#f5c451',
    'priority-medium-bg': '#3a2e10',
    'priority-low': '#9fc0ff',
    'priority-low-bg': '#14284a',
    // Elevation
    'shadow-sm': '0 1px 2px rgba(0,0,0,.45)',
    'shadow-md': '0 12px 30px rgba(0,0,0,.6)',
  },

  copy: {
    'app.tagline': 'The pack sleeps. You hunt.',
    'mode.sub.focus': 'Lone wolf mode',
    'timer.longInfo': 'The pack has been fed. The alpha eats last.',
    'timer.working': 'Hunting: {title}',
    'timer.noTask': 'No prey selected · pick one (optional)',
    'timer.notCounted': 'The alpha does not quit. You are not the alpha.',
    'timer.switch.body': 'This ends your hunt, and it won’t count. A wolf does not let go of its prey.',
    'picker.title': 'Choose your prey',
    'picker.none': 'No prey',
    'picker.noneSub': 'The lone wolf needs no target',
    'tasks.completed': 'Hunted',
    'tasks.current': 'Hunting',
    'tasks.focus': 'Hunt this',
    'tasks.empty': 'The alpha does not concern himself with an empty to-do list.',
    'tasks.emptyDone': 'Nothing hunted yet. Even the alpha was once a pup.',
    'tasks.completedOn': 'Hunted {date}',
    'tasks.doneToast': '“{title}” feared the wolf. It was right to.',
    'tasks.deletedToast': 'The alpha does not concern himself with that task.',
    'tasks.del.title': 'Leave “{title}” to the sheep?',
    'stats.empty.title': 'A wolf is not measured by numbers',
    'stats.weekNone': 'This week: nothing. The wolf is loudest when silent.',
    'alert.focusDone': 'The alpha does not celebrate. He hunts again.',
    'alert.focusDoneLong': 'Four hunts. The lion is king, but the wolf does not perform in the circus.',
    'alert.toShort': 'Rest for {n} minutes. Even the moon disappears sometimes.',
    'alert.toLong': 'Howl at the moon for {n} minutes. Alone.',
    'alert.breakDone': 'Sheep rest. Wolves return.',
    'alert.toFocus': 'The alpha does not ask if you are ready. {n} minutes.',
    'alert.startFocus': 'Hunt',
    'alert.ok': '*nods silently*',
    'ach.toast': 'They laughed at the lone wolf. Then: {name}',
    'notif.deadlineOne': '1 task is due soon. The alpha does not concern himself with deadlines. You should.',
    'notif.deadlineMany': '{n} tasks are due soon. The alpha does not concern himself with deadlines. You should.',
    'notif.dailyTitle': 'The moon is watching',
    'notif.dailyBody': 'While the sheep scroll, the wolf focuses.',
    'set.saved': 'Settings saved. The alpha does not explain his preferences.',
    'currency.equippedToast': '{name} equipped. The wolf changes his fur, never his nature.',
  },
  // Celebration: moon pulse (decorated in theme.css).
  decorations: {
    celebration: () => `<div class="deco-celebration"></div>`,
  },

  // Theme-only CSS, scoped under [data-theme="alpha-wolf"].
  stylesheet: new URL('./theme.css', import.meta.url).href,
};
