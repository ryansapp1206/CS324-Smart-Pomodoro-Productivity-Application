# Design Document

## System Architecture
RAModoro (Smart Pomodoro Productivity Application) follows a **local-first, peer-to-peer** architecture. It is designed to work as a standalone web application or browser extension without a centralized server.

### Architecture Diagram (Description)
- **UI Layer (Vanilla JS/HTML/CSS)**: Renders screens and handles user interactions.
- **Application Logic (App Services)**: Manages the timer state, task orchestration, and shop/stats calculations.
- **Data Access Layer (local-backend.js)**: Abstracts storage operations and enforces validation.
- **Storage Driver (storage.js)**: Handles the persistence to `localStorage` (web) or `chrome.storage` (extension).
- **Sync Protocol (sync-client.js & merge.js)**: Manages snapshots and conflict resolution via LAN discovery.

## Technology Stack Rationale
- **Vanilla JavaScript (ES Modules)**: Chosen to eliminate build-step complexity (no Webpack/Babel needed for basic operation), ensuring long-term maintainability and performance.
- **Local-First Storage**: Prioritizes user privacy and offline capability. Data is never sent to a cloud server.
- **Node.js Test Runner**: Leverages the built-in `node --test` for zero-dependency automated testing.
- **GitHub Actions**: Provides automated linting, testing, and deployment to GitHub Pages.

## UI Design Patterns
- **Modular Screen Architecture**: Each feature (Timer, Tasks, Stats) is a self-contained module in `src/screens/`.
- **Component-Based UI**: Common elements (buttons, banners, avatars) are reusable functions in `src/ui/components.js`.
- **Responsive Layout**: CSS Grid and Flexbox are used to ensure the app is usable on mobile, tablet, and desktop browser dimensions.
