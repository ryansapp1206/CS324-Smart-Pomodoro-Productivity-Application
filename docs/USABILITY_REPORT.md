# Usability Report

## 1. Summary

- Participants: 5 (none on the project team)
- Mean SUS score: 79 (range 52.5 to 95)
- Tasks completed without help: 35 of 35 attempts (100%)
- Biggest problems found: 1) the timer-length settings are hard to find (P1, P2, P3) 2) creating a task was slow for one
  participant (P5) 3) syncing between devices isn't easy enough (P5)
- Changes made because of the testing: 2 (editable timer lengths on the Timer screen, a Complete button), plus 1 keyboard fix from the accessibility check (see Section 8)

## 2. Method

- **App tested:** deployed site `https://ryansapp1206.github.io/CS324-Smart-Pomodoro-Productivity-Application/`,
  build: P2 to P5 used `v1.0` (commit `99d711e`); P1 used an earlier build
- **Participants:** 5 people recruited outside the team
- **Tasks (same wording and order for everyone):** T1 register; T2 add a task with High priority and a due date;
  T3 set the focus length to 1 minute; T4 start a session for the task, pause, resume; T5 find the completed-session
  count; T6 mark the task done; T7 sign out, sign in, find the task. Full wording: `docs/usability/TEST_PLAN.md`.
- **Measures:** task outcome (success / assisted / fail), time on task in seconds, error count, the System Usability
  Scale (SUS), and open questions. Hints were given only after 3 minutes stuck or on request, and counted as "assisted".

## 3. Participants (no names or identifying details)

One participant was recorded as a friend of a team member and four as working adults. Ages ranged from the 18-24 band to
45+. Four of the five never use to-do or focus apps.

| Code | Age band | Role | Uses to-do/focus apps | Device | Browser |
|------|----------|------|-----------------------|--------|---------|
| P1 | 18-24 | Friend | Daily | Phone | Chrome |
| P2 | 25-34 | Working | Never | Desktop | Edge |
| P3 | 18-24 | Working | Never | Desktop | Chrome |
| P4 | 18-24 | Working | Never | Phone (iPhone) | Safari |
| P5 | 45+ | Working | Never | Phone (Android) | Chrome |

## 4. Results

### 4.1 Task results

| Task | Participants | Completed unaided | Completed with help | Failed | Completion (any) | Median time (s) | Mean errors |
|---|---|---|---|---|---|---|---|
| T1 Register | 5 | 5 (100%) | 0 | 0 | 100% | 25 | 0 |
| T2 Add task | 5 | 5 (100%) | 0 | 0 | 100% | 20 | 0 |
| T3 Set focus length | 5 | 5 (100%) | 0 | 0 | 100% | 30 | 0.2 |
| T4 Start session for the task | 5 | 5 (100%) | 0 | 0 | 100% | 1 | 0 |
| T5 Find completed-session count | 5 | 5 (100%) | 0 | 0 | 100% | 1 | 0 |
| T6 Mark the task done | 5 | 5 (100%) | 0 | 0 | 100% | 4 | 0 |
| T7 Sign out | 5 | 5 (100%) | 0 | 0 | 100% | 4 | 0 |

Everyone finished every task without help. Setting the focus length (T3) caused the most trouble: P1 took 101 seconds, P2
took 45 and made the only recorded error, and P3 took 30. Adding a task (T2) was slowest for P1 (49 seconds) and P5 (47).

The T4, T5 and T7 times for P2 to P5 are not reliable, since many are too short to cover the whole task. No conclusions are
drawn from them. P1's error counts were not recorded for T4 to T7.

### 4.2 SUS

| Participant | SUS score (0-100) |
|---|---|
| P1 | 77.5 |
| P2 | 95 |
| P3 | 80 |
| P4 | 90 |
| P5 | 52.5 |

The mean is 79 (range 52.5 to 95), above the commonly cited average of about 68. Five participants is a small sample.
P5, the oldest participant, scored the app well below average at 52.5 and strongly agreed that they would need a technical
person's support to use it. P3, P4 and P5 also strongly disagreed that they would use the app frequently.

## 5. Issues found

Severity: **Cosmetic** (noticed, no effect), **Minor** (slows people down), **Major** (people struggle or need help),
**Critical** (people can't complete a core task).

| ID | Problem | Task | Participants affected | Severity | Status |
|----|---------|------|-----------------------|----------|--------|
| U1 | Hard to find where to change the timer lengths | T3 | P1, P2, P3 | Minor | Fixed, not retested (Section 8) |
| U2 | Got stuck creating a task | T2 | P5 | Minor | Open |
| U3 | Wanted an easier way to sync data across devices | Feedback | P5 | Minor | Open |

## 6. User feedback summary

These are the answers from P2 to P5. No open answers were recorded for P1.

- What people found easiest: creating tasks (P2), starting the timer (P3, P5) and the brainrot mode (P4).
- What confused them: adjusting the timer settings (P2, P3), completing tasks (P4) and starting tasks (P5).
- What they said was missing: an efficient way of changing the timer settings (P3) and an easy way to sync data across
  devices (P5). P2 and P4 said nothing was missing.
- Would they use it instead of their current tool: not applicable, since none of the four use one.

## 7. Accessibility

### Lighthouse

The deployed app's dashboard screen (signed in) was checked with Lighthouse in Chrome DevTools on 2026-12-07. It scored **100 out of 100** for Accessibility.

- **Passed:** 18 audits, including colour contrast, button names, ARIA roles and attributes, touch target size, the page title, the language attribute, and a main landmark
- **Not applicable:** 45 audits
- **Failed:** none
- **Manual checks:** Lighthouse lists 10 items it can't test itself, such as tab order and focus handling. They are in the first screenshot below and were not part of the score.

![Lighthouse accessibility score of 100, with the 10 items to check manually](usability/screenshots/lighthouse-accessibility-score.png)

![Lighthouse passed audits: 18 passed](usability/screenshots/lighthouse-accessibility-passed-audits.png)

### Phones

P1 (phone, Chrome), P4 (iPhone, Safari) and P5 (Android, Chrome) completed every task on their phones.

## 8. Design changes made

Three changes were made after the testing sessions. None of them has been retested with participants. The screenshots were taken with a test account at the commit before each change and at the change itself.

| Change | Why | Commit |
|--------|-----|--------|
| Timer lengths can be edited from the Timer screen | U1 (P1, P2, P3 could not find where to change them) | [`4aa0dab`](https://github.com/ryansapp1206/CS324-Smart-Pomodoro-Productivity-Application/commit/4aa0dab) |
| Complete button on the Timer and Tasks screens | P4 was confused about completing tasks (Section 6) | [`4e0aa90`](https://github.com/ryansapp1206/CS324-Smart-Pomodoro-Productivity-Application/commit/4e0aa90) |
| Space starts, pauses or resumes the timer, and Tab no longer loses focus at the volume slider | Keyboard check after the Lighthouse run (Section 7) | [`f270bee`](https://github.com/ryansapp1206/CS324-Smart-Pomodoro-Productivity-Application/commit/f270bee) |

### Edit timer lengths from the Timer screen

Before, the lengths could only be changed in Settings. Now an **Edit times** link under the clock opens a Timer lengths pop-up with the focus, short break and long break lengths. A session that is already running keeps its current length.

![Timer screen before and after, and the new Edit times pop-up](usability/screenshots/design-timer-lengths.png)

### Complete button

Before, a task was completed by tapping a small circle next to it on the Tasks screen, and nothing on the Timer screen completed it. Now each open task on the Tasks screen has a **Complete** button in place of the circle, and so does the task shown on the Timer screen. Completing a task also shows an Undo button in the confirmation message.

![Tasks screen before and after](usability/screenshots/design-complete-button-tasks.png)

![Timer screen with a task selected, before and after](usability/screenshots/design-complete-button-timer.png)

### Keyboard fixes

Space now starts, pauses or resumes the timer from anywhere on the Timer screen, not only when the Start button has been clicked. Before, pressing Tab after the Mute button moved focus to nothing on screens that support hover, because the volume slider was hidden. Now the slider appears and takes focus.

![Tabbing past the Mute button, before and after](usability/screenshots/design-volume-tab.png)

## 9. Limitations

Small sample (5 people), recruited by convenience and tested in one session each. P1 used an earlier build than P2 to P5
(`v1.0`). Some task times are not reliable (see Section 4.1). Results show trends, not statistics. The design changes in Section 8 were not retested with participants.
