# Usability test plan and moderator script

Goal: find out whether people who have never seen the app can register, manage tasks and run a focus session
without help, and where they get stuck. Everything recorded must be what really happened.

## 1. Before you start (do this today)

- [ ] **Freeze the build.** Test the deployed site, and agree that nobody merges to `main` during the test days.
      Write the commit or tag you tested in the report (Section 2 of `docs/USABILITY_REPORT.md`).
- [ ] **Pilot once** with a teammate to check the script and timing. A pilot does not count as a participant.
- [ ] **Recruit at least 5 people who are not on your team** (aim for 6 or 7 in case someone drops out).
      Classmates from other teams, friends, family, roommates and coworkers are all fine.
      Vary them if you can: age, student or not, how often they use to-do or Pomodoro apps, phone or laptop.
- [ ] Book 20 minutes each (15 for the tasks, 5 for the questionnaire and chat), in person or on a screen share.
- [ ] Prepare one moderator and one note-taker per session if possible (one person can do both).
- [ ] Open the deployed site in a **private window** so every participant starts with no saved data.
- [ ] Print or open `OBSERVER_SHEET.md` (one per participant) and have a stopwatch ready.
- [ ] Put the SUS questionnaire (`SUS_QUESTIONNAIRE.md`) in a Google Form or print it.

Privacy: use **P1, P2, P3...** only. Never write names, emails or other identifying details in your notes, the CSVs
or the report. Tell participants to use a made-up email such as `p1@example.com` when registering.

## 2. Moderator script (read this aloud)

> "Thanks for helping. We are testing an app, not you. There are no wrong answers, and if something is confusing,
> that is the app's fault and exactly what we want to find out. It takes about 20 minutes. You can stop at any time.
> I won't use your name anywhere. I'll take notes on what you do and how long things take. Is it OK to take notes
> [and to record the screen, with no audio of you]?
>
> Please think out loud as you go: say what you are looking for and what you expect to happen. I can't help during
> the tasks, but I'll tell you if I need to move on. Ready?"

Then ask the **background questions** and note the answers (age band, role, experience, device):
- Which age band are you in? (under 18 / 18-24 / 25-34 / 35-44 / 45+) *(adults only; do not test minors)*
- Are you a student, working, or something else?
- How often do you use a to-do list or Pomodoro/focus timer app? (never / sometimes / often)

## 3. Tasks

Hand the participant one task at a time on a card. **Use the same wording and order for everyone.** Don't use the
app's own button names in the wording, and don't give hints.

| # | Task card (what the participant reads) | Counts as success when | Expected path (for you only) |
|---|----------------------------------------|------------------------|-------------------------------|
| T1 | "Create an account for yourself using a made-up email address." | Signed in and on the main screen | Register form: email, password of 8+ characters, optional name |
| T2 | "Add a task called *Write a one-page summary*. Make it high priority and due three days from now." | Task is in the list with High priority and the right due date | Tasks tab, new task form |
| T3 | "Change the timer so a focus session lasts 1 minute." | Settings saved with focus = 1 | Settings, timer lengths, Save |
| T4 | "Start a focus session for the task you just added. Pause it for a few seconds, then continue it." | Session was running with that task attached, paused, then resumed | Task menu or timer task picker, Start, Pause, Resume |
| T5 | "When the timer finishes, find out how many focus sessions you have completed." | Participant states the correct count (1) | Stats tab |
| T6 | "Mark your task as done." | Task shows as completed | Task checkbox or menu |
| T7 | "Sign out, then sign back in and find your task again." | Task found after signing back in | Sign out, sign in, Tasks tab |

Timing rules:
- Start the stopwatch when the participant has read the card and says they are starting. Stop when they say they are
  done **or** you can see the success condition is met.
- **T5:** start timing only after the 1-minute countdown has ended (don't count the waiting time).
- If someone is stuck for **3 minutes**, or asks for help, give one small hint and mark the task **assisted**.
  If they still can't finish after the hint, or you move them on, mark it **fail**.

Outcome codes: `success` (alone), `assisted` (finished after a hint), `fail` (did not finish).

An **error** is each wrong click or path that doesn't move the task forward, each time a form shows a validation
message, and each clear misunderstanding. Tally them on the observer sheet as you go.

## 4. After the tasks

1. Hand over the **SUS questionnaire** (10 statements) and ask them to answer quickly, without overthinking.
2. Ask these open questions and write short notes (no names):
   - What was the easiest part? What was the most confusing?
   - Was anything missing that you expected?
   - Would you use this instead of what you use now? Why or why not?
3. Thank them. Keep their sheet and form together under their code (P1, P2, ...).

## 5. Accessibility checks (you do these, not the participants)

Run each on the deployed site, and record scores and issues in the report.

- **Lighthouse:** Chrome DevTools (F12) → **Lighthouse** tab → tick Accessibility, Performance and Best practices →
  run once for **Mobile** and once for **Desktop** → save a screenshot of the scores and note the failed items.
  Run it on the sign-in page *and* on the main app screen after signing in.
- **axe:** install the *axe DevTools* browser extension, run **Scan all of my page** on the main screens, and record
  the number of issues by severity.
- **Keyboard only:** unplug the mouse. Using only Tab, Shift+Tab, Enter and Space, can you register, add a task,
  start/pause/resume the timer and complete a task? Is the focus outline always visible? Note anything unreachable.
- **Contrast and type:** check text contrast on your main themes (Lighthouse reports failures). Zoom the page to 200%
  and confirm nothing is cut off.
- **Responsive:** resize the window to about 375 px wide (or use DevTools device mode) and use the main screens.

## 6. Schedule (presentation is Mon Dec 7, submission Dec 8)

| When | What |
|------|------|
| Wed Dec 2 | Freeze the build, pilot with a teammate, recruit participants, book sessions, run Lighthouse and axe |
| Thu Dec 3 - Fri Dec 4 | Run the 5+ sessions; fill in the CSVs right after each one |
| Fri Dec 4 | Run `node scripts/usability-summary.mjs`; list issues and give each a severity |
| Fri Dec 4 - Sat Dec 5 | Fix the most important problems on branches with reviewed PRs; take before and after screenshots |
| Sat Dec 5 | Quick re-check of the fixes (optionally with 1 or 2 of the same people) |
| Sat Dec 5 - Sun Dec 6 | Finish `docs/USABILITY_REPORT.md`; copy the SUS score and quotes into the pitch deck |

## 7. Recording the data

After each session, add rows to the three CSV files in this folder (see the header row of each):
- `participants.csv`: one row per participant (age band, role, familiarity, device, browser)
- `tasks.csv`: one row per participant per task (outcome, seconds, errors, a short note without commas or in quotes)
- `sus.csv`: one row per participant with the ten answers (1 to 5, exactly as the participant marked them)

Then, from the repo root, run `node scripts/usability-summary.mjs` to get the tables for the report.
