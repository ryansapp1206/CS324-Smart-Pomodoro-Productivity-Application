# API Documentation (Internal Data Layer)

Since this application is local-first, the "API" consists of the exported functions in `src/data/local-backend.js` that interact with the local storage and sync layers.

## Authentication Methods

### `signUp(email, password, displayName)`
- **Request**: email (string), password (string, min 8), displayName (string).
- **Response**: `PublicUser` object.
- **Errors**: `email-taken`, `invalid-email`, `weak-password`.

### `signIn(email, password)`
- **Request**: email (string), password (string).
- **Response**: `PublicUser` object.
- **Errors**: `invalid-credentials`.

### `signOut()`
- **Action**: Clears the authentication session from storage.

## Task Management Methods

### `saveTask(taskInput)`
- **Request**: `{ id?, title, priority, due? }`
- **Response**: Full `Task` object with `updatedAt` timestamp.
- **Errors**: `not-found` (if updating invalid ID), validation errors.

### `getTasks()`
- **Response**: Array of `Task` objects.

### `deleteTask(id)`
- **Action**: Marks the task as deleted using a tombstone marker for sync.

## Session and Stats Methods

### `recordSession(sessionInput)`
- **Request**: `{ id, taskId?, startedAt, durationMinutes }`
- **Response**: Saved `Session` object.

### `getSessions({ days })`
- **Request**: Optional `days` filter (number).
- **Response**: Filtered and sorted array of sessions.

## Device Sync Methods

### `exportSnapshot()`
- **Response**: A full, sanitized JSON snapshot of the user's data for transmission.

### `importSnapshot(remoteSnapshot)`
- **Request**: JSON snapshot from another device.
- **Response**: `{ snapshot, changed: boolean }`. Performs a CRDT-style merge.
