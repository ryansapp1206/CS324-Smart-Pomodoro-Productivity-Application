# Tests

```
npm test
```

Needs Node.js 20 or newer. Nothing to install.

| Folder | What | How it runs |
|--------|------|-------------|
| `unit/` | Timer rules, validation, streaks/achievements/balance, helpers, sync merge | Automatic, `npm test` and GitHub Actions |
| `integration/` | Sign-up/sign-in, saved data, shop purchases and device sync | Automatic, `npm test` and GitHub Actions |
| `system/` | End-to-end scenarios on the deployed site | Manual, results recorded in `system/SYSTEM_TESTS.md` |

Test IDs (UT-xx, IT-xx, ST-xx) appear in each test's name and in `docs/test-report.md`.
