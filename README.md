# RAModoro: Smart Pomodoro Productivity Application

A local-first, privacy-focused productivity tool combining the Pomodoro Technique with task management, cross-device LAN synchronization, and gamified progress tracking. Developed as a team project for CS 324.

---

## Live Demo
- **Web App**: [https://ryansapp1206.github.io/cs324](https://ryansapp1206.github.io/cs324)

---

## Technology Stack
- **Frontend**: Vanilla JavaScript (ES Modules), HTML5, CSS3 (No framework runtime overhead)
- **Data & Storage**: Local-first architecture using `localStorage` and `IndexedDB` abstractions
- **Synchronization**: Custom peer-to-peer snapshot merging over LAN
- **Testing**: Built-in `node --test` test runner
- **CI/CD**: GitHub Actions for automated testing and GitHub Pages deployment

---

## Features
- **Accounts & Authentication**: Secure registration and login using PBKDF2 (150k iterations).
- **Custom Pomodoro Timer**: Adjustable focus, short break, and long break intervals with a 4-session cycle.
- **Task Management**: Prioritized tasks linked directly to focus timer sessions.
- **Productivity Dashboard**: Streak tracking, activity graphs, and achievement unlocks.
- **Gamification Shop**: Earn focus balance to purchase custom themes and sounds.
- **LAN Sync**: Sync your data seamlessly between devices on the same network.

---

## Local Setup & Build Instructions

### Prerequisites
- Node.js >= 20.0.0
- Git

### Installation
1. **Clone the repository**:
   ```bash
   git clone https://github.com/ryansapp1206/CS324-Smart-Pomodoro-Productivity-Application.git
   cd CS324-Smart-Pomodoro-Productivity-Application
   ```

2. **Run tests**:
   ```bash
   npm test
   ```

3. **Start local web app**:
   Simply serve the repository root using any static HTTP server, or open `index.html` directly in a modern web browser.

4. **Run Local LAN Sync Service**:
   ```bash
   node sync-service/pomodoro-sync.mjs
   ```

---

## Running Automated Tests
Run the unit, integration, system, and security tests with a single command:
```bash
npm test
```

## Linting and Formatting
ESLint finds likely mistakes and Prettier keeps the code layout consistent. GitHub Actions runs both checks on every push and pull request. They need Node.js 20.19+, 22.13+ or 24+, and an internet connection the first time.
```bash
npm run format   # fix the formatting
npm run lint     # check for mistakes and formatting
```

---

## Team Members & Roles
- **Cashton W.** — Full-Stack Developer, Test & Storage Integration
- **Ryan S.** — Frontend Lead, UI/UX & Deployment Pipeline

---

## AI Use Statement
Claude Code (an AI assistant by Anthropic) was used during development to assist with drafting test scenarios, refactoring backend data models, generating documentation templates, and verifying code quality and accessibility standards.

---

## Documentation Links
All required project documentation can be found in the `/docs` directory:
- [Software Requirements Specification (SRS)](docs/srs.md)
- [Design Document](docs/design-document.md)
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Test Report](docs/test-report.md)
- [Usability Report](docs/USABILITY_REPORT.md)
- [User Manual](docs/user-manual.md)
- [Deployment Guide](docs/deployment-guide.md)
