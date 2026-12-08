# Design Document

## System Architecture
RAModoro (Smart Pomodoro Productivity Application) follows a **local-first** architecture. It runs as a standalone web application or browser extension without a central server. Devices share data directly over the local network.

### Architecture Diagram
![Architecture diagram](diagrams/architecture-diagram.png)

The diagram is generated from [`diagrams/architecture-diagram.dot`](diagrams/architecture-diagram.dot) with Graphviz. Arrows show which part calls which.

### Layers
- **UI Layer (Vanilla JS/HTML/CSS)**: Renders screens and handles user interactions.
- **Application Logic (App Services)**: Manages the timer state, task orchestration, and shop/stats calculations.
- **Services**: The timer scheduler, alerts and sound, the session queue, and the sync engine.
- **Data Access Layer (`src/data/local-backend.js`)**: Abstracts storage operations and enforces validation.
- **Storage Driver (`src/core/storage.js`)**: Handles the persistence to `localStorage` (web) or `chrome.storage.local` (extension).
- **Sync (`src/sync/engine.js`, `merge.js`, `crypto.js`, `relay.js`, and `src/app/sync-client.js`)**: Builds encrypted snapshots, merges them without duplicates, and talks to the local sync helper (`sync-service/pomodoro-sync.mjs`) on the LAN.

### Data Flow
1. A screen calls a function in the data access layer, for example to add a task or record a finished focus session.
2. The data access layer validates the input and returns an error code if it is invalid.
3. If it is valid, the change is written through the storage driver, and the screen re-renders from the saved data.
4. The sync engine sends encrypted snapshots to a paired device and merges what it receives back.

The only outside service is EmailJS, which sends the password reset email. Tasks, sessions and settings never leave the user's own devices.

## UI Wireframes
The wireframes show the layout of each main screen. They follow the design prototype in `design/prototype`. Labels in the final app differ slightly from the prototype's.

### Signing in and password reset
![Sign-in wireframes](diagrams/wireframes-sign-in.png)

### Main screens
![Main screen wireframes](diagrams/wireframes-main.png)

Every main screen has the same header and a five-tab bar (Timer, Tasks, Stats, Shop, Settings). The Devices screen opens from Settings and has a Back button.

## Technology Stack Rationale
- **Vanilla JavaScript (ES Modules)**: Chosen to eliminate build-step complexity (no Webpack/Babel needed for basic operation), ensuring long-term maintainability and performance.
- **Local-First Storage**: Prioritizes user privacy and offline capability. Data is never sent to a cloud server.
- **Node.js Test Runner**: Leverages the built-in `node --test` for zero-dependency automated testing.
- **GitHub Actions**: Provides automated linting, testing, and deployment to GitHub Pages.

## UI Design Patterns
- **Modular Screen Architecture**: Each feature (Timer, Tasks, Stats) is a self-contained module in `src/screens/`.
- **Component-Based UI**: Common elements (buttons, banners, avatars) are reusable functions in `src/ui/components.js`.
- **Responsive Layout**: CSS Grid and Flexbox are used to ensure the app is usable on mobile, tablet, and desktop browser dimensions.
