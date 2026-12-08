# API Documentation (Internal Data Layer)

Since this application is local-first, the "API" consists of the exported functions in `src/data/local-backend.js` that interact with the local storage and sync layers. The rest of the app calls them only through `src/data/index.js`, which picks the backend and re-exports each function.

## Conventions

- Every function is asynchronous and returns a Promise.
- A failure throws an error with a `code` (for example `email-taken`) and a `message` that is ready to show to the user. The error codes are listed under each function.
- Functions marked "needs sign-in" throw `signed-out` if nobody is signed in.
- `PublicUser` is `{ id, email, displayName, createdAt }`. It never includes the password hash or salt.

## Authentication Methods

### `signUp(email, password, displayName)`
- **Request**: email (string), password (string, min 8), displayName (string, optional, up to 40 characters).
- **Action**: Creates the account with an empty set of tasks, sessions and purchases and default settings, and signs it in.
- **Response**: `PublicUser` object.
- **Errors**: `email-taken`, `invalid-email`, `weak-password`, `invalid-name`.

### `signIn(email, password)`
- **Request**: email (string), password (string).
- **Response**: `PublicUser` object.
- **Errors**: `invalid-credentials` (the same error for an unknown email and a wrong password).

### `signOut()`
- **Action**: Clears the authentication session from storage.

### `getCurrentUser()`
- **Action**: Reads who is signed in, so the app can keep you signed in after a reload.
- **Response**: `PublicUser` object, or `null` if nobody is signed in.

### `updateProfile({ displayName })`
- **Needs sign-in.**
- **Request**: displayName (string, up to 40 characters). An empty name keeps the current one.
- **Response**: The updated `PublicUser` object.
- **Errors**: `invalid-name`, `signed-out`.

## Password Reset Methods

A reset is three steps: request the email, open the link, set the new password. The link holds a one-time code. Only a SHA-256 hash of the code is stored, and the link expires after 30 minutes. See [PASSWORD_RESET.md](PASSWORD_RESET.md).

### `resetPassword(email)`
- **Request**: email (string).
- **Action**: Saves a new reset record and emails the account a one-time reset link. A newer request replaces an older link. If no account has that email, it succeeds and sends nothing, so nobody can use it to find out which emails have accounts.
- **Response**: Nothing.
- **Errors**: `invalid-email`, or an error from the email service if the email can't be sent (the reset record is removed in that case).

### `checkResetCode(code)`
- **Request**: code (string, from the link).
- **Response**: The email of the account the code is for.
- **Errors**: `invalid-reset-link` (the code is wrong, expired or already used).

### `confirmPasswordReset(code, newPassword)`
- **Request**: code (string), newPassword (string, min 8).
- **Action**: Checks the code again, saves the new password with a new salt, and deletes the reset record so the link can't be used twice.
- **Response**: Nothing.
- **Errors**: `invalid-reset-link`, `weak-password`.

## Task Management Methods

All of these need sign-in.

### `saveTask(taskInput)`
- **Request**: `{ id?, title, description?, priority?, dueDate?, completed? }`. Leave out `id` to create a task. `title` is required (up to 100 characters), `description` is up to 1000 characters, `priority` is `Low`, `Medium` or `High`, and `dueDate` is `YYYY-MM-DD`.
- **Response**: Full `Task` object with an `updatedAt` timestamp. Marking a task completed sets `completedAt`, and un-completing it clears it.
- **Errors**: `invalid-task` (missing or too long title), `not-found` (updating an unknown id), `signed-out`.

### `getTasks()`
- **Response**: Array of `Task` objects.

### `deleteTask(id)`
- **Action**: Removes the task and marks it as deleted using a tombstone marker, so device sync does not bring it back.

## Session and Stats Methods

All of these need sign-in.

### `recordSession(sessionInput)`
- **Request**: `{ id?, taskId?, startedAt?, durationMinutes }`. A missing `id` is generated, a missing `startedAt` is the current time, and `durationMinutes` is rounded to a whole number, at least 1. Saving a session with an existing `id` replaces that session.
- **Response**: Saved `Session` object.

### `getSessions({ days })`
- **Request**: Optional `days` filter (number). Without it, all sessions are returned.
- **Response**: Sessions that started within that many days, oldest first.

## Settings Methods

Both need sign-in.

### `getSettings()`
- **Response**: The account's settings with every field present. Missing values fall back to the defaults.

### `saveSettings(settings)`
- **Request**: A settings object (see [Database Design](database-design.md)). Missing fields are filled in with the defaults, and `volume` is limited to 0 to 100.
- **Action**: Saves the settings and records when they changed, for device sync.
- **Response**: The saved settings.
- **Errors**: `invalid-duration` (each timer length must be a whole number: focus 1 to 120, short break 1 to 60, long break 1 to 90 minutes), `signed-out`.

## Shop Methods

Both need sign-in.

### `getPurchases()`
- **Response**: Array of `Purchase` objects.

### `purchase(itemId, price)`
- **Request**: `itemId` (string, `kind:id`) and the `price` the user saw.
- **Action**: Checks that the item exists, is not already owned, that the price matches the shop's price, and that the balance covers it. Then saves the purchase.
- **Response**: The saved `Purchase` object.
- **Errors**: `invalid-item` (unknown item or a price that doesn't match), `already-owned`, `not-enough-balance`, `signed-out`.

### `unlockBrainrot()`
- **Needs sign-in.**
- **Action**: Unlocks Brainrot mode for the account. It is saved as a purchase with a price of 0, so device sync carries it. Calling it twice is safe.
- **Response**: Array of all `Purchase` objects.

## Device Sync Methods

Both need sign-in.

### `exportSnapshot()`
- **Response**: A full, sanitized JSON snapshot of the user's data for transmission.

### `importSnapshot(remoteSnapshot)`
- **Request**: JSON snapshot from another device.
- **Response**: `{ snapshot, changed: boolean }`. Performs a CRDT-style merge.
