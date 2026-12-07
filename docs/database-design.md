# Database Design

## Collections / State Schema
The application uses a local-first architecture where the entire user state is stored as a single JSON object in `localStorage` (via `src/core/storage.js`).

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
- `deletedTasks`: Object (Tombstone map: `taskId -> deletionTimestamp`)
- `profileUpdatedAt`: ISO 8601 String

### Task Object
- `id`: String
- `title`: String
- `priority`: 'Low' | 'Medium' | 'High'
- `due`: ISO 8601 String
- `createdAt`: ISO 8601 String
- `updatedAt`: ISO 8601 String
- `completedAt`: ISO 8601 String (Optional)

### Session Object
- `id`: String
- `taskId`: String (Linked to Task)
- `startedAt`: ISO 8601 String
- `durationMinutes`: Number

### Purchase Object
- `itemId`: String
- `price`: Number
- `purchasedAt`: ISO 8601 String
