# Deployment Guide

## Hosting
RAModoro is a static website with no server. The live site is hosted on **GitHub Pages** and deployed automatically by GitHub Actions.

- **Live URL**: `https://ryansapp1206.github.io/CS324-Smart-Pomodoro-Productivity-Application/`
- **One-time setup**: in the repository, open Settings, then Pages, and set the source to **GitHub Actions**.

## Environment and secrets
No environment variables are needed to run or deploy the app. There are no private keys.

- The password reset email uses EmailJS. Its service, template and public key IDs are in `src/config.js`. The public key is meant to be public.
- Optional settings for the sync service and the build are listed in `.env.example`: `POMODORO_SYNC_PORT`, `POMODORO_SYNC_DISCOVERY_PORT`, `POMODORO_SYNC_HOME` and `VERSION`.
- To use a different EmailJS account, change the IDs in `src/config.js` and `siteUrl` to the new site address.

## Build
Requirements: Node.js 20 or newer, and the `zip` command (the build fails without it).

```bash
node scripts/build.mjs            # everything
node scripts/build.mjs web        # only one: chrome, firefox, web or sync
```

The output is in `dist/`:

| Output | What it is |
| --- | --- |
| `dist/web/` | The website, with the extension files and the sync service under `downloads/` |
| `dist/pomodoro-chrome-<version>.zip` and `dist/chrome/` | Chrome, Edge and Brave extension |
| `dist/pomodoro-firefox-<version>.xpi` and `dist/firefox/` | Firefox extension |
| `dist/pomodoro-sync.mjs` | The LAN sync service |

Set `VERSION=1.0.0` to choose the extension version.

## Deploy
1. Make sure the tests pass: `npm test`.
2. Push to `main`. The **Build extensions and site** workflow (`.github/workflows/build.yml`) builds everything and deploys `dist/web` to GitHub Pages.
3. The **Tests** workflow (`.github/workflows/test.yml`) runs `npm test` and `npm run lint` on every push and pull request.
4. To make a release, push a tag that starts with `v`, such as `v1.0`. The workflow then attaches the Chrome, Firefox and sync service files to a GitHub Release.
5. Check the live site after a deploy: open the URL, register a new account and add a task.

## Installing the browser extensions
- **Chrome, Edge or Brave**: unzip `pomodoro-chrome-<version>.zip` (or use `dist/chrome/`), open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and select the folder.
- **Firefox**: open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and select `dist/firefox/manifest.json` (or the `.xpi`). An unsigned add-on is removed when Firefox closes.

## Deploying the LAN sync service
Each device that syncs runs the sync service. See [SYNC.md](SYNC.md) for pairing.
1. Install Node.js 18 or newer.
2. Run the service (the site also serves it at `downloads/pomodoro-sync.mjs`):
   ```bash
   node sync-service/pomodoro-sync.mjs
   ```
3. If a firewall blocks it, open the port:
   ```bash
   node sync-service/pomodoro-sync.mjs firewall --apply
   ```
