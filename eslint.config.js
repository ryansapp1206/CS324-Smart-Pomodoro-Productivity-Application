/* ESLint: finds likely mistakes without running the code. Prettier handles the layout.
   The rules are listed here, so there's no package to install. */

const names = (list) => Object.fromEntries(list.split(/\s+/).map((name) => [name, 'readonly']));

// Built into both browsers and Node.
const shared = names(
  `AbortController AbortSignal Blob TextDecoder TextEncoder URL URLSearchParams atob btoa clearInterval clearTimeout
   console crypto fetch performance queueMicrotask setInterval setTimeout structuredClone`
);
const browser = names(
  `Audio AudioContext CSS CustomEvent Element Event HTMLElement Image MutationObserver Notification ResizeObserver
   cancelAnimationFrame document getComputedStyle history localStorage location matchMedia navigator
   requestAnimationFrame sessionStorage window`
);

export default [
  { ignores: ['dist/', 'design/'] },
  {
    files: ['**/*.{js,mjs}'],
    languageOptions: { ecmaVersion: 2024, sourceType: 'module', globals: shared },
    rules: {
      'constructor-super': 'error',
      eqeqeq: ['error', 'always', { null: 'ignore' }],
      'getter-return': 'error',
      'no-class-assign': 'error',
      'no-compare-neg-zero': 'error',
      'no-cond-assign': 'error',
      'no-const-assign': 'error',
      'no-debugger': 'error',
      'no-dupe-args': 'error',
      'no-dupe-class-members': 'error',
      'no-dupe-else-if': 'error',
      'no-dupe-keys': 'error',
      'no-duplicate-case': 'error',
      'no-empty': 'error',
      'no-eval': 'error',
      'no-fallthrough': 'error',
      'no-func-assign': 'error',
      'no-import-assign': 'error',
      'no-redeclare': 'error',
      'no-self-assign': 'error',
      'no-undef': 'error',
      'no-unreachable': 'error',
      'no-unsafe-finally': 'error',
      'no-unused-vars': ['error', { args: 'after-used', argsIgnorePattern: '^_' }],
      'no-var': 'error',
      'prefer-const': 'error',
      'use-isnan': 'error',
      'valid-typeof': 'error',
    },
  },
  { files: ['src/**/*.js'], languageOptions: { globals: browser } },
  { files: ['src/extension/**/*.js'], languageOptions: { globals: names('chrome') } },
  { files: ['scripts/**', 'sync-service/**', 'tests/**'], languageOptions: { globals: names('Buffer process') } },
];
