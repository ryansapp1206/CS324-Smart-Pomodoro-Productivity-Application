# RAModoro: Smart Pomodoro Productivity Application

A local-first, privacy-focused productivity tool that combines the Pomodoro Technique with task management, cross-device LAN sync, and gamified progress tracking. Built by team RAM Ranch for CS 324 (Software Engineering).

<p>
  <img src="docs/screenshots/timer.png" alt="Timer screen" width="200">
  <img src="docs/screenshots/tasks.png" alt="Tasks screen" width="200">
  <img src="docs/screenshots/dashboard.png" alt="Stats dashboard" width="200">
  <img src="docs/screenshots/settings.png" alt="Settings screen" width="200">
</p>

---

## Live Demo
- **Web app**: [https://ryansapp1206.github.io/CS324-Smart-Pomodoro-Productivity-Application/](https://ryansapp1206.github.io/CS324-Smart-Pomodoro-Productivity-Application/)

The app works on desktop and phone browsers. Your data stays on your device unless you turn on LAN sync.

---

## Features
- **Accounts**: Sign up, sign in and reset a forgotten password by email. Passwords are hashed with PBKDF2 (150k iterations).
- **Pomodoro timer**: Adjustable focus, short break and long break lengths, with a long break after every 4 focus sessions. Press Space to start, pause or resume.
- **Tasks**: Create, edit, prioritize and complete tasks, and link them to focus sessions.
- **Stats dashboard**: Daily totals, a 7-day chart, streaks and achievements.
- **Shop**: Earn points from focus sessions, finished tasks and achievements, then spend them on themes and sounds.
- **LAN sync**: Keep your data in step between devices on the same network.
- **Browser extensions**: Chrome and Firefox builds of the same app.

---

## Technology Stack
- **Frontend**: Vanilla JavaScript (ES modules), HTML5 and CSS3, no framework
- **Storage**: Local-first, using `localStorage` (or extension storage)
- **Sync**: Small Node.js service that merges snapshots over the LAN (`sync-service/`)
- **Password reset email**: EmailJS
- **Testing**: Built-in `node --test` runner
- **CI/CD**: GitHub Actions (tests, lint, extension builds, GitHub Pages deploy)

---

## Local Setup

### Prerequisites
- Git
- Node.js 20 or newer (needed for the tests, the sync service and the extension build)
- Python 3 or any other static file server (only to view the app locally)

### Steps
1. **Clone the repository**
   ```bash
   git clone https://github.com/ryansapp1206/CS324-Smart-Pomodoro-Productivity-Application.git
   cd CS324-Smart-Pomodoro-Productivity-Application
   ```

2. **Run the app locally**
   Browsers block ES modules on `file://` pages, so opening `index.html` by double-clicking will show a blank page. Serve the folder instead:
   ```bash
   python3 -m http.server 8080
   ```
   Then open http://localhost:8080 in your browser. (`npx serve` or any other static server works too.)

3. **Run the tests**
   ```bash
   npm test
   ```

4. **Optional: run the LAN sync service**
   ```bash
   node sync-service/pomodoro-sync.mjs
   ```
   See [docs/SYNC.md](docs/SYNC.md) for how to connect devices.

### Building the browser extensions
```bash
node scripts/build.mjs
```
The build needs Node.js 18+ and the `zip` command. It writes the Chrome (.zip) and Firefox (.xpi) packages to `dist/`. See the [Deployment Guide](docs/deployment-guide.md) for loading them in a browser.

### Configuration
Password reset email uses EmailJS. Its public keys are in `src/config.js`. The app needs no private keys or `.env` file, and the repository stores no secrets. The sync service reads an optional `POMODORO_SYNC_PORT` environment variable if you want a different port.

---

## Testing
```bash
npm test
```
Runs the unit, integration, system and security tests. Results and requirement coverage are in the [Test Report](docs/test-report.md).

## Linting and Formatting
ESLint finds likely mistakes and Prettier keeps the code layout consistent. GitHub Actions runs both checks on every push and pull request. They need Node.js 20.19+, 22.13+ or 24+, and an internet connection the first time.
```bash
npm run format   # fix the formatting
npm run lint     # check for mistakes and formatting
```

---

## Team Members & Roles
| Member | GitHub | Role |
| --- | --- | --- |
| Cashton Winpigler | [@CashtonW](https://github.com/CashtonW) | Testing, project planning, frontend, QA |
| Ryan Sapp | [@ryansapp1206](https://github.com/ryansapp1206) | Frontend, interactive prototype, themes |
| Thaddeus Mathewson-Wood | [@Korwith](https://github.com/Korwith) | Backend, browser extension, accounts and login, sync |
| Abel Barrows | [@AbelZBarrows](https://github.com/AbelZBarrows) | Password reset |

See the [Team Contribution Report](docs/team-contribution-report.pdf) for details.

---

## AI Use Statement
Team members used AI tools while building this project:
- **Claude** (Anthropic): Cashton, Ryan and Abel. Used to port the interactive prototype into the working app, draft test scenarios, write documentation, review code and check accessibility.
- **GitHub Copilot**: Cashton and Ryan. Used for code completion and suggestions.

All AI-generated code and text was reviewed, tested and edited by the team before it was committed. The team is responsible for the final work.

---

## Documentation
All project documentation is in the [`docs/`](docs) folder:
- [Software Requirements Specification (SRS)](docs/srs.md)
- [Design Document](docs/design-document.md)
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Test Report](docs/test-report.md)
- [Usability Report](docs/USABILITY_REPORT.md)
- [User Manual](docs/user-manual.md)
- [Deployment Guide](docs/deployment-guide.md)
- [Team Contribution Report](docs/team-contribution-report.pdf)

For developers: [DEVELOPING.md](DEVELOPING.md), [Sync guide](docs/SYNC.md), [Password reset](docs/PASSWORD_RESET.md).
