# Team Contribution Report

**Project:** RAModoro: Smart Pomodoro Productivity Application  
**Course:** CS 324  
**Date:** December 5, 2026  

---

## Team Members & Primary Roles

- **Cashton W.** — Full-Stack Developer, Test & Storage Integration Lead
- **Ryan S.** — Frontend Lead, UI/UX Architect & CI/CD Pipeline Lead

---

## Detailed Breakdown of Contributions

### Cashton W.
- **Backend & Data Architecture:**
  - Designed and implemented the local-first storage abstraction layer using `localStorage` and `IndexedDB`.
  - Built secure account management with PBKDF2 hashing (150,000 iterations) and per-user cryptographic salts.
  - Developed custom peer-to-peer LAN snapshot synchronization and conflict resolution rules (CRDT-inspired merge logic).
- **Testing & Verification:**
  - Authored comprehensive test suites spanning unit, integration, system, security compliance, and usability scenarios (51 tests total using `node --test`).
  - Configured test traceability to functional requirements (SRS) and verified error handling.
- **Documentation & Standards:**
  - Co-authored SRS, Database Design, Test Report, and API Specification documents.
  - Performed code quality audits (commenting, console statement sanitization, structure optimization).

### Ryan S.
- **Frontend & UI/UX Development:**
  - Architected modular vanilla JavaScript component system and dynamic view renderer without framework runtime overhead.
  - Designed custom Pomodoro timer controller, interval cycle manager (4-session cycle), and sound/notification engine.
  - Implemented the Gamification Shop system, streak tracking algorithms, productivity statistics dashboard, and achievement engine.
- **Theme & Asset Engine:**
  - Built dynamic CSS custom properties theme engine featuring 12 professional themes and 8 custom theme ecosystems.
  - Created SVG icon library (`src/core/icons.js`) and audio feedback system.
- **CI/CD & Deployment:**
  - Configured GitHub Actions workflow (`.github/workflows/test.yml`) for automated testing on push and pull requests.
  - Maintained GitHub Pages deployment pipeline and GitHub repository project management.

---

## Summary of Shared Responsibilities
- **Usability Testing:** Co-developed usability test plan, observer sheets, SUS questionnaire, and evaluation script.
- **Code Reviews:** Conducted peer code reviews via GitHub Pull Requests to maintain main branch stability.
- **Final Deliverables:** Co-created user manual, deployment guide, and pitch presentation materials.
