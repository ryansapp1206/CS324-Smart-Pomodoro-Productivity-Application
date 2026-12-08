# Database Design

## ER Diagram

The app has no database server. All data is kept as JSON on the user's device. This diagram shows how that data relates, as if it were tables. The diagram source is in [`diagrams/er-diagram.mmd`](diagrams/er-diagram.mmd) (Mermaid).

![ER diagram: user, task, session, purchase, settings and password reset](diagrams/er-diagram.png)

| Relationship | Meaning |
| --- | --- |
| User to Task, Session and Purchase | One user has many of each. They are stored under that user's id, so one user never sees another's data. |
| User to Settings | Each user has exactly one settings object. |
| Task to Session | A focus session can be linked to one task, or to none. A task can have many sessions. |
| User to Password Reset | At most one reset link is pending on a device at a time. A newer request replaces the older one. |

Settings shows only some of its fields in the diagram. The full list is below.

## Collections / State Schema
The application uses a local-first architecture. The accounts and their data are stored as one JSON object under the key `localStore` (via `src/core/storage.js`). In a web page that is `localStorage`, where every key starts with `brp:`. In the browser extension it is the extension's own storage (`storage.local`). It has two parts: `users`, keyed by email, and `data`, keyed by user id.

### Account Schema
Each user is stored in the `users` collection:
- `id`: String (Unique identifier, e.g., `u_...`)
- `email`: String (Unique, normalized to lowercase)
- `displayName`: String
- `salt`: String (Hex-encoded for PBKDF2)
- `passwordHash`: String (150k iteration PBKDF2 hash)
- `createdAt`: ISO 8601 String

### Account Data Schema (per-user)
Stored under `store.data[userId]`:
- `tasks`: Array of Task Objects
- `sessions`: Array of Session Objects
- `purchases`: Array of Purchase Objects
- `settings`: Object (normalized via `normalizeSettings`)
- `settingsUpdatedAt`: ISO 8601 String
- `deletedTasks`: Object (Tombstone map: `taskId -> deletionTimestamp`, used so device sync does not bring back deleted tasks)
- `profileUpdatedAt`: ISO 8601 String

### Task Object
- `id`: String
- `title`: String (required, up to 100 characters)
- `description`: String (up to 1000 characters, may be empty)
- `priority`: 'Low' | 'Medium' | 'High' | null
- `dueDate`: String, `YYYY-MM-DD`, or null
- `completed`: Boolean
- `completedAt`: ISO 8601 String, or null while the task is open
- `createdAt`: ISO 8601 String
- `updatedAt`: ISO 8601 String (used by device sync)

### Session Object
- `id`: String
- `taskId`: String, or null (Linked to Task)
- `startedAt`: ISO 8601 String
- `durationMinutes`: Number (whole minutes, at least 1)

### Purchase Object
- `itemId`: String (`kind:id`, naming the shop item)
- `price`: Number
- `purchasedAt`: ISO 8601 String

Unlocking the Brainrot mode is saved as a purchase with a price of 0, so device sync carries it too.

### Settings Object
- `durations`: Object with `focus`, `shortBreak` and `longBreak`, in whole minutes (defaults 25, 5 and 15)
- `alertSound`, `sessionAlerts`, `breakAlerts`, `deadlineReminders`, `autoStart`, `reduceMotion`, `showAchievements`, `achievementsCollapsed`: Boolean
- `dailyReminder`: Object with `enabled` (Boolean) and `time` (`HH:MM`)
- `volume`: Number, 0 to 100
- `theme`, `soundPack`, `avatar`, `accent`, `mode`: String (`mode` is `professional` or `brainrot`)
- `taskSort`: `due` | `priority`

### Password Reset Record
Stored separately from the accounts, under the key `passwordReset`:
- `email`: String (the account it is for)
- `codeHash`: String (SHA-256 hash of the code in the emailed link, never the code itself)
- `expiresAt`: Number (a timestamp in milliseconds; the link lasts 30 minutes)

The record is deleted after the password is changed, so the link works only once.
