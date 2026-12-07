# Software Requirements Specification (SRS)

## 1. Introduction
RAModoro (Smart Pomodoro Productivity Application) is a web-based, local-first tool designed to help users manage tasks and maintain focus using the Pomodoro technique.

## 2. Functional Requirements

| Req ID | Description |
| :--- | :--- |
| **FR-01** | **Accounts**: Users shall be able to register, sign in, and reset passwords securely. |
| **FR-02** | **Timer**: The timer shall support focus sessions, short breaks, and long breaks, with a 4-session cycle. |
| **FR-03** | **Tasks**: Users shall be able to create, list, complete, and delete tasks. |
| **FR-04** | **Sessions**: Focus sessions shall be linkable to specific tasks. |
| **FR-05** | **Sync**: The app shall support local-first synchronization of data across multiple devices via LAN. |
| **FR-06** | **Dashboard**: Users shall be able to view productivity statistics (streaks, progress, etc.). |
| **FR-07** | **Notifications**: The app shall trigger browser notifications at the end of sessions. |

## 3. Non-Functional Requirements

| Req ID | Description |
| :--- | :--- |
| **NFR-01** | **Security**: Passwords shall be hashed using PBKDF2 with 150k iterations. |
| **NFR-02** | **Accessibility**: The UI shall be keyboard-navigable and adhere to contrast standards. |
| **NFR-03** | **Responsiveness**: The UI shall adapt to various screen sizes. |
| **NFR-04** | **Data Integrity**: Sync logic must handle conflicts via "latest-update-wins" and tombstone markers. |
