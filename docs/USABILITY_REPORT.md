# Usability Report

> Template. Fill in every section from what actually happened: the real participants, the real numbers, the real
> screenshots and the real commits. Do not invent participants, results or quotes. (Fabricating usability results is an
> Honor Code violation.) AI use: this template was drafted with Claude; the testing and its data are the team's own.

## 1. Summary

- Participants: __ (none on the project team)
- Mean SUS score: __ (range __ to __)
- Tasks completed without help: __ of __ attempts (__%)
- Biggest problems found: 1) ______ 2) ______ 3) ______
- Changes made because of the testing: ______ (see Section 8)

## 2. Method

- **App tested:** deployed site `https://ryansapp1206.github.io/CS324-Smart-Pomodoro-Productivity-Application/`,
  build (commit or tag): `______`
- **When and where:** dates ______; in person / screen share (circle one)
- **Participants:** __ people recruited outside the team; each took about __ minutes. Pilot session (not counted): yes / no
- **Tasks (same wording and order for everyone):** T1 register; T2 add a task with High priority and a due date;
  T3 set the focus length to 1 minute; T4 start a session for the task, pause, resume; T5 find the completed-session
  count; T6 mark the task done; T7 sign out, sign in, find the task. Full wording: `docs/usability/TEST_PLAN.md`.
- **Measures:** task outcome (success / assisted / fail), time on task in seconds, error count, the System Usability
  Scale (SUS), and open questions. Hints were given only after 3 minutes stuck or on request, and counted as "assisted".
- **Accessibility checks:** Lighthouse (mobile and desktop), axe DevTools, keyboard-only walkthrough, 200% zoom, 375 px width.

## 3. Participants (no names or identifying details)

Paste the participant section printed by `node scripts/usability-summary.mjs`, then add a short sentence on the mix
(for example, "three students and two working adults, ages 18 to 44").

| Code | Age band | Role | Uses to-do/focus apps | Device | Browser |
|------|----------|------|-----------------------|--------|---------|
| P1 | | | | | |
| P2 | | | | | |
| P3 | | | | | |
| P4 | | | | | |
| P5 | | | | | |

## 4. Results

### 4.1 Task results

Paste the task table from `node scripts/usability-summary.mjs`.

Short comment on the results (which tasks were easy, which were hard, and why): ______

### 4.2 SUS

Paste the SUS table from the script. Mean: __. Compare it with the commonly cited average of about 68 and say what
it means for this app, and note that __ participants is a small sample.

## 5. Issues found

Severity: **Cosmetic** (noticed, no effect), **Minor** (slows people down), **Major** (people struggle or need help),
**Critical** (people can't complete a core task).

| ID | Problem (what happened) | Task | Participants affected | Severity | Fix | PR / commit | Status |
|----|-------------------------|------|-----------------------|----------|-----|-------------|--------|
| U1 | | | | | | | |
| U2 | | | | | | | |
| U3 | | | | | | | |

## 6. User feedback summary

Group the open answers into themes (positive and negative). Short anonymous quotes are fine, such as
"P3: ..." without any identifying detail.

- What people liked: ______
- What confused or annoyed them: ______
- What they said was missing: ______

## 7. Accessibility

| Check | Result | Evidence |
|-------|--------|----------|
| Lighthouse accessibility, sign-in page (mobile / desktop) | __ / __ | screenshot |
| Lighthouse accessibility, main app (mobile / desktop) | __ / __ | screenshot |
| axe DevTools issues (critical / serious / moderate / minor) | __ / __ / __ / __ | screenshot |
| Keyboard-only: register, add task, start/pause/resume, complete task | pass / problems: ______ | |
| Visible focus outline on all controls | yes / no: ______ | |
| Text contrast (themes tested: ______) | pass / failures: ______ | |
| 200% zoom, nothing cut off | yes / no: ______ | |
| Responsive at about 375 px | yes / no: ______ | |

Accessibility problems found and how each was fixed (or why not): ______

## 8. Design changes made

For each change, show before and after, and link the work.

| Issue ID | Before (screenshot) | After (screenshot) | Pull request / commit |
|----------|---------------------|--------------------|-----------------------|
| U1 | | | |
| U2 | | | |

If you re-tested a fix with someone, say how many people and what happened. If a known problem is left unfixed,
say why (for example, out of time, or low severity).

## 9. Limitations

Small sample (__ people), recruited by convenience, tested in one session each, on the build `______`. Results
show trends, not statistics.

## 10. Numbers for the pitch deck's "traction" slide

- __ independent testers, mean SUS __ (about 68 is the commonly cited average)
- __% of tasks completed without help
- Top 3 problems found and fixed because of the feedback: ______
- One short quote (anonymous): ______
