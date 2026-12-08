# Deployment Guide

## Live Deployment (GitHub Pages)

The primary web app is hosted on **GitHub Pages** and deployed automatically using GitHub Actions.

- **Live URL**: `https://ryansapp1206.github.io/CS324-Smart-Pomodoro-Productivity-Application/`

### Automatic CI/CD Pipeline
Every push to the `main` branch triggers the GitHub Actions workflow `.github/workflows/build.yml` (or `test.yml` for tests):
1. Runs the test suite via `npm test`.
2. Packages the web assets into `dist/web`.
3. Deploys the static assets directly to GitHub Pages.

## Deploying the LAN Sync Service
To use cross-device sync on a local network:
1. Ensure Node.js 18+ is installed on the device.
2. Run the sync service:
   ```bash
   node sync-service/pomodoro-sync.mjs
   ```
3. If blocked by a firewall, apply the firewall rule:
   ```bash
   node sync-service/pomodoro-sync.mjs firewall --apply
   ```

## Environment Variables
The application is local-first and does not require third-party cloud secrets. A `.env.example` file is provided for completeness.
