# Test Report

## 1. Summary

| Level | Tests | Result | How it runs |
| --- | --- | --- | --- |
| Unit | 54 (UT-01 to UT-54) | 54 passed | `npm test`, and GitHub Actions on every push and pull request |
| Integration | 24 (IT-xx, in `tests/integration/` and `tests/unit/odds.test.js`) | 24 passed | Same |
| Automated workflows | 10 (SYST-01 to SYST-10) | 10 passed | Same. They run the data layer directly, not the deployed site |
| Security | 1 (SEC-01) | 1 passed | Same |
| System, on the deployed site | 4 (ST-01 to ST-04) | 4 passed | By hand. The checklist and results are in [`tests/system/SYSTEM_TESTS.md`](../tests/system/SYSTEM_TESTS.md) |

- **Run on:** 2026-12-07, Node.js 22, commit `8ac53b1`
- **Command:** `npm test` (89 tests, 0 failed)
- **Linting:** `npm run lint` runs ESLint and a Prettier check, and passes
- **Requirement IDs** are from the Baseline Requirements Specification (BRS)

## 2. Traceability to the BRS

Test names are in the test files. IT numbers repeat between files, so each is listed with its file.

| BRS | Requirement | Tests |
| --- | --- | --- |
| 1.1 | Register, reject bad input | UT-12, UT-13, IT-01 and IT-03 (`accounts-and-data`), SYST-01, ST-01 |
| 1.2 | Log in, one message for a failed attempt | IT-02 (`accounts-and-data`), IT-08 (`password-reset`), SYST-08 |
| 1.3 | Log out, data no longer visible | IT-01 and IT-03 (`accounts-and-data`), SYST-02 |
| 1.4 | Stay signed in | ST-01 (page refresh). No automated test |
| 1.5 | Reset password by emailed link | IT-07 to IT-14 (`password-reset`), IT-02 (`accounts-and-data`), SYST-08 |
| 1.6 | View and edit profile | UT-13, IT-12 (`core-app-logic`), SYST-09 |
| 2.1 | Create a task | UT-16, UT-17, IT-10 (`core-app-logic`), SYST-02 |
| 2.2 | Edit a task | SYST-02 |
| 2.3 | Delete a task | IT-10 (`core-app-logic`), SYST-02 |
| 2.4 | Complete and reopen | UT-18, SYST-02 |
| 2.5 | Priority, due date and sorting | UT-17 (field rules). The sort control has no automated test |
| 2.6 | Current task | SYST-01 (session linked to a task) |
| 3.1 | Start, pause, resume, stop, reset | UT-01, UT-03, UT-04, UT-10, UT-51, IT-07 (`core-app-logic`) |
| 3.2 | Three modes, default and custom lengths | UT-14, UT-15, IT-08 and IT-09 (`core-app-logic`), SYST-02 |
| 3.3 | Long break after every fourth focus session | UT-07, UT-08, UT-49, UT-50, ST-02 |
| 3.4 | Next mode at 00:00 | UT-06, UT-09, IT-13 (`core-app-logic`), SYST-07 |
| 3.5 | Time and mode shown | UT-30 (clock format). The screen itself has no automated test |
| 3.6 | Only finished sessions count | UT-06, UT-10, UT-19, UT-51 |
| 4.1 to 4.4 | Dashboard (optional) | UT-19, UT-22 to UT-25 (progress counters), SYST-05, SYST-06. The chart and empty state have no automated test |
| 5.1 to 5.3 | Notifications (optional) | IT-09 (`core-app-logic`) covers saving settings. Alerts and reminders have no automated test |
| 6.1 to 6.5 | Sync (optional) | UT-35 to UT-40, IT-06 (`extended-sync`, `shop-and-sync`), IT-07 (`extended-sync`), SYST-04, ST-04. Retry and error messages have no automated test |

Other tests: UT-20 and IT-05 (shop purchases), UT-26 to UT-29 (achievements and balance), UT-31 to UT-34 (helpers), UT-41 to UT-48 and IT-15 (brainrot unlock), SYST-03 and SYST-10 (shop and export), SEC-01 (task text can't inject HTML), UT-52 to UT-54 (the Space shortcut, from the keyboard accessibility check).

## 3. System tests on the deployed site

These ran by hand against the live app. The steps, expected results and recorded outcomes are in [`tests/system/SYSTEM_TESTS.md`](../tests/system/SYSTEM_TESTS.md).

| ID | Covers | BRS | Result |
| --- | --- | --- | --- |
| ST-01 | Register, add a task, finish a focus session, refresh | 1.1, 1.4, 2.1, 3.6 | Pass |
| ST-02 | Four focus sessions lead to a long break | 3.2, 3.3 | Pass |
| ST-03 | Buy a sound once, duplicate purchase refused | Shop | Pass |
| ST-04 | Two devices sync with no duplicates | 6.3, 6.4 | Pass |

## 4. Defects found and fixed

| Defect | Fix |
| --- | --- |
| Tests used 3-character passwords, which sign-up rejects | Fixtures now use passwords of at least 8 characters |
| A sync test treated merged sessions as a replacement, not a union | The test now checks for a union |
| No sound played when a session ended, because the alert sound defaulted to off | `alertSound` now defaults to on (commit `6776470`) |
| Stopping or skipping the long break left the count at 4, so every later focus session led to another long break (BRS 3.3) | `reset()` starts a new cycle, with tests UT-49 to UT-51 (commit `04d7cf1`) |
| Space did nothing to start the timer unless it had focus, and Tab lost focus at the volume slider (found in the keyboard-only check) | Space now starts, pauses or resumes the timer when nothing else is focused, with tests UT-52 to UT-54 (commit `f270bee`) |
| The usability and security tests only asserted `true`, so they checked nothing | The usability placeholder was removed, and SEC-01 now checks that task text is escaped (commit `04d7cf1`) |

## 5. Known gaps

- The automated SYST tests call the data layer, not the browser. The ST tests cover the browser.
- Screens (sorting, timer display, dashboard chart, notifications) are checked by hand, not by automated tests.
- An earlier test run found that `scripts/build.mjs` failed on a computer without the `zip` command. The Deployment Guide doesn't mention this yet.
