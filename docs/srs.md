# Software Requirements Specification (SRS)

## 1. Introduction

### 1.1 Purpose
This document says what RAModoro (Smart Pomodoro Productivity Application) must do. It lists who uses the app, what they can do with it (use cases and user stories), and the functional and non-functional requirements. It builds on the project's Baseline Requirements Specification (BRS), and Section 7 links each BRS requirement to the requirements and user stories here.

### 1.2 Scope
RAModoro is a web-based, local-first tool that helps users manage tasks and keep focus using the Pomodoro technique. It runs in a browser, with Chrome and Firefox extension builds of the same app. Accounts and data are stored on the user's device, and there is no central server. An optional helper program lets a user's devices on the same local network (LAN) sync with each other.

### 1.3 Definitions
| Term | Meaning |
| :--- | :--- |
| Pomodoro | A timed work method: a focus session, then a short break, with a longer break after every four focus sessions. |
| Focus session | One countdown in Focus mode. It counts only when it reaches 00:00. |
| Local-first | Data is kept on the user's device. The app works without a server. |
| Sync | Merging a user's data between their devices over the LAN. |
| BRS | The Baseline Requirements Specification the project started from. |

## 2. Overall Description

### 2.1 Users and other actors
| Actor | Description |
| :--- | :--- |
| User | A person who wants to plan tasks and work in focused sessions. They use a phone or a computer browser. This is the only person who uses the app directly. |
| Email service (EmailJS) | An outside service the app calls to send the password reset email. |
| Other device | Another copy of RAModoro on the same LAN that the user has paired with, to sync data. |

### 2.2 Operating environment
- A modern desktop or mobile browser (such as Chrome, Firefox or Safari), or the Chrome or Firefox extension.
- For sync: Node.js 18 or newer on each device, to run the sync helper (`pomodoro-sync.mjs`), and a shared LAN.
- For the password reset email: an internet connection.

### 2.3 Assumptions and constraints
- All account data is stored in the browser. A user must open a password reset link in the same browser where the account was made.
- The optional BRS cloud synchronization (section 6) was not built as a cloud database. LAN device sync (FR-05) was built instead.

## 3. Use Cases

### 3.1 Use case diagram

![Use case diagram: the User, the email service and another device, with the 14 use cases of RAModoro](diagrams/use-case-diagram.png)

The diagram source is [`diagrams/use-case-diagram.svg`](diagrams/use-case-diagram.svg).

### 3.2 Use case list
| ID | Use case | Actors | Related requirements |
| :--- | :--- | :--- | :--- |
| UC-01 | Register an account | User | FR-01 |
| UC-02 | Log in | User | FR-01 |
| UC-03 | Log out | User | FR-01 |
| UC-04 | Reset a forgotten password | User, Email service | FR-01 |
| UC-05 | Edit profile | User | FR-09 |
| UC-06 | Manage tasks (create, edit, delete, complete, reopen, sort) | User | FR-03 |
| UC-07 | Select a task to focus on | User | FR-04 |
| UC-08 | Run a focus session (start, pause, resume, stop, reset) | User | FR-02 |
| UC-09 | Change timer lengths | User | FR-02 |
| UC-10 | Receive alerts and reminders | User | FR-07 |
| UC-11 | View the stats dashboard | User | FR-06 |
| UC-12 | Sync devices | User, Other device | FR-05 |
| UC-13 | Use the shop | User | FR-08 |
| UC-14 | Change settings | User | FR-09 |

UC-07 extends UC-08: choosing a task is optional, and a focus session can run with no task.

### 3.3 Main use case descriptions

**UC-01 Register an account**
- **Actor**: User
- **Precondition**: The user is not signed in.
- **Main flow**: 1) The user opens Create an account. 2) They enter an email, a password of at least 8 characters and, optionally, a display name. 3) The system creates the account and signs the user in on the Timer screen.
- **Alternative flows**: The email is not valid, the email is already registered, or the password is shorter than 8 characters. The system shows a clear message and the user can correct it.

**UC-02 Log in**
- **Actor**: User
- **Precondition**: The user has an account.
- **Main flow**: 1) The user enters their email and password. 2) The system signs them in. The user stays signed in across a page refresh until they log out.
- **Alternative flow**: The email or password is wrong. The system shows one message that does not say which one was wrong.

**UC-04 Reset a forgotten password**
- **Actors**: User, Email service
- **Precondition**: The user has an account in this browser.
- **Main flow**: 1) The user chooses Forgot password and enters their email. 2) The system saves a one-time code (only its hash) that works for 30 minutes and asks the email service to send a reset link. 3) The user opens the link in the same browser. 4) The user enters and confirms a new password of at least 8 characters. 5) The system saves it and deletes the code. 6) The user logs in with the new password.
- **Alternative flows**: The email has no account. The system shows the same "check your email" message and sends nothing. The link is wrong, expired or already used. The system says so and sends the user back to Forgot password. The email can't be sent. The system shows a message and the user can try again.

**UC-06 Manage tasks**
- **Actor**: User
- **Precondition**: The user is signed in.
- **Main flow**: The user creates a task with a title and, optionally, a description, priority and due date. They can edit it, complete it, reopen it, sort open tasks by due date or priority, or delete it after confirming.
- **Alternative flow**: The title is empty or longer than 100 characters. The system shows a message and does not save the task.

**UC-08 Run a focus session**
- **Actor**: User
- **Precondition**: The user is signed in on the Timer screen.
- **Main flow**: 1) The user starts a focus session. 2) The system counts down and shows the time left and the mode. 3) At 00:00 the system records the session, alerts the user, and moves to a short break, or a long break after every fourth focus session.
- **Alternative flows**: The user pauses and resumes, stops, or resets. A session that is stopped or reset is not counted.

**UC-12 Sync devices**
- **Actors**: User, Other device
- **Precondition**: The sync helper is running on both devices, and both are on the same LAN and signed in.
- **Main flow**: 1) The user picks the other device under Nearby devices. 2) A 6-digit code appears on the other device. 3) The user types the code, and the other device accepts the pairing. 4) The two devices merge their data, with the latest change winning, and keep merging as changes are made.
- **Alternative flows**: The code is wrong three times, and the pairing is stopped. A device can't be reached, and it syncs when it is back on the network.

## 4. User Stories

| ID | User story | Acceptance criteria | BRS |
| :--- | :--- | :--- | :--- |
| US-01 | As a new user, I want to register with my email and a password, so that I have an account. | A valid email and a password of at least 8 characters create the account. An invalid email, an email already in use, or a short password is rejected with a clear message. | 1.1 |
| US-02 | As a registered user, I want to log in with my email and password, so that I can reach my data. | Correct details sign me in. Wrong details show one message that does not say which was wrong. | 1.2 |
| US-03 | As a user, I want to stay signed in when I refresh the page or restart the app, so that I don't log in every time. | After a refresh I am still signed in until I log out. | 1.4 |
| US-04 | As a user, I want to log out, so that nobody else can see my data. | After logging out, none of my data is visible in the app. | 1.3 |
| US-05 | As a user who forgot my password, I want a reset link sent to my email, so that I can get back in. | A link arrives by email. It works once and for 30 minutes, and then lets me set a new password. | 1.5 |
| US-06 | As a user, I want to edit my display name, so that the app shows the name I want. | I can view and change my display name, up to 40 characters. | 1.6 |
| US-07 | As a user, I want to create a task with a title and optional details, so that I can plan my work. | A title of 1 to 100 characters is required. A description, a priority (Low, Medium, High) and a due date are optional. | 2.1 |
| US-08 | As a user, I want to edit a task, so that I can fix or update it. | I can change every field of an existing task. | 2.2 |
| US-09 | As a user, I want to delete a task, so that my list only holds what matters. | The app asks me to confirm before the task is deleted. | 2.3 |
| US-10 | As a user, I want to mark a task complete and reopen it, so that I can track what is done. | Completed tasks are shown apart from open ones, and I can reopen one. | 2.4 |
| US-11 | As a user, I want to see each task's priority and due date and sort my tasks, so that I know what to do first. | Open tasks show their priority and due date, and can be sorted by due date or by priority. | 2.5 |
| US-12 | As a user, I want to pick a task to work on, so that my focus time is tied to it. | The chosen task's name shows near the timer. A session can also run with no task. | 2.6 |
| US-13 | As a user, I want to start, pause, resume, stop and reset the timer, so that I stay in control of my session. | All five controls work. Stop ends the session early and returns to a full Focus timer. Reset returns the current mode to its full length. | 3.1 |
| US-14 | As a user, I want focus, short break and long break modes with sensible lengths, so that I can follow the Pomodoro method. | The defaults are 25, 5 and 15 minutes. I can change the lengths. | 3.2 |
| US-15 | As a user, I want a long break after every fourth focus session, so that I rest properly. | After the fourth completed focus session, a long break comes in place of the short break. | 3.3 |
| US-16 | As a user, I want the timer to move on by itself at 00:00, and only finished sessions to count, so that my progress is accurate. | At 00:00 the timer switches to the next mode. A session counts only if it reached 00:00, never if it was stopped or reset. | 3.4, 3.6 |
| US-17 | As a user, I want to see the time left and the current mode, so that I know where I am. | The timer shows minutes and seconds and the mode name. | 3.5 |
| US-18 | As a user, I want to see my progress, so that I stay motivated. | The stats screen shows today's sessions, focus time and completed tasks, a chart of the last 7 days, my streak and my achievements. With no history it shows a short explanation. | 4.1 to 4.4 |
| US-19 | As a user, I want an alert when a session or break ends, so that I don't have to watch the clock. | A sound and a visible message say what ended and what comes next. The message appears even when sound is off. | 5.1 |
| US-20 | As a user, I want reminders about tasks due soon, and to turn alerts and reminders on and off, so that I don't miss deadlines or get bothered. | Open tasks due today or tomorrow are reminded at most once per task per day. Alert sound and deadline reminders can be turned off separately. | 5.2, 5.3 |
| US-21 | As a user with more than one device, I want my data to match on all of them, so that I can switch devices. | After pairing devices on the same LAN, my tasks, sessions and settings are merged between them. | FR-05 |
| US-22 | As a user, I want to earn points and spend them on themes, sounds and pictures, so that I enjoy using the app. | Focus sessions, completed tasks and achievements earn points. I can buy and equip shop items I can afford. | FR-08 |
| US-23 | As a user, I want a clear message and a way to try again when something can't be loaded or saved, so that I'm not stuck. | The app shows a clear message and a Retry button, and does not crash. | 6.5 |

## 5. Functional Requirements

| Req ID | Description |
| :--- | :--- |
| **FR-01** | **Accounts**: Users shall be able to register, sign in, and reset passwords securely. |
| **FR-02** | **Timer**: The timer shall support focus sessions, short breaks, and long breaks, with a 4-session cycle. |
| **FR-03** | **Tasks**: Users shall be able to create, list, complete, and delete tasks. |
| **FR-04** | **Sessions**: Focus sessions shall be linkable to specific tasks. |
| **FR-05** | **Sync**: The app shall support local-first synchronization of data across multiple devices via LAN. |
| **FR-06** | **Dashboard**: Users shall be able to view productivity statistics (streaks, progress, etc.). |
| **FR-07** | **Notifications**: The app shall trigger browser notifications at the end of sessions. |
| **FR-08** | **Shop**: Users shall earn points for focus sessions, completed tasks and achievements, and spend them on themes, sound packs and profile pictures. |
| **FR-09** | **Profile and settings**: Users shall be able to edit their display name and change settings such as timer lengths, alert sound, volume, deadline reminders, auto-start and theme. |

## 6. Non-Functional Requirements

| Req ID | Description |
| :--- | :--- |
| **NFR-01** | **Security**: Passwords shall be hashed using PBKDF2 with 150k iterations. |
| **NFR-02** | **Accessibility**: The UI shall be keyboard-navigable and adhere to contrast standards. |
| **NFR-03** | **Responsiveness**: The UI shall adapt to various screen sizes. |
| **NFR-04** | **Data Integrity**: Sync logic must handle conflicts via "latest-update-wins" and tombstone markers. |
| **NFR-05** | **Local-first**: The app shall work without a server, and a user's data shall stay on their device unless they choose to sync it over their LAN. |
| **NFR-06** | **Reliability**: When data cannot be loaded or saved, the app shall show a clear message with a way to retry, and shall not crash. |

## 7. Traceability to the Baseline Requirements

| BRS | Topic | Required? | Requirement | User story | Use case |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1.1 | Register | Required | FR-01 | US-01 | UC-01 |
| 1.2 | Log in | Required | FR-01 | US-02 | UC-02 |
| 1.3 | Log out | Required | FR-01 | US-04 | UC-03 |
| 1.4 | Stay signed in | Required | FR-01 | US-03 | UC-02 |
| 1.5 | Reset password | Required | FR-01, NFR-01 | US-05 | UC-04 |
| 1.6 | Profile | Required | FR-09 | US-06 | UC-05 |
| 2.1 to 2.5 | Create, edit, delete, complete, sort tasks | Required | FR-03 | US-07 to US-11 | UC-06 |
| 2.6 | Current task | Required | FR-04 | US-12 | UC-07 |
| 3.1 to 3.6 | Timer controls, modes, long break, counting | Required | FR-02 | US-13 to US-17 | UC-08, UC-09 |
| 4.1 to 4.4 | Dashboard | Optional | FR-06 | US-18 | UC-11 |
| 5.1 to 5.3 | Notifications | Optional | FR-07, FR-09 | US-19, US-20 | UC-10, UC-14 |
| 6.1 to 6.4 | Cloud synchronization | Optional | Not built as a cloud database. LAN sync (FR-05) was built instead. | US-21 | UC-12 |
| 6.5 | Errors and retry | Optional | NFR-06 | US-23 | |
