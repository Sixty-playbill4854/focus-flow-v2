# FocusFlow

**A private, browser-based study planner that combines tasks, subjects, a weekly schedule, a Pomodoro timer and analytics in one workspace. No account, no backend: your data stays in your browser.**

![Landing page](docs/screenshots/landing.png)

## Features
- **Dashboard:** task statistics, today's completion, today's and upcoming study sessions, weekly goal progress per subject, 7-day focus chart, and a guided first-run empty state
- **My Tasks:** subjects, priorities, due dates, search, filters, sorting, overdue highlighting, completion progress
- **Study Planner:** week and day views, add/edit/delete sessions, daily scheduled hours, overlap warnings, today highlighted
- **Subjects:** colours, descriptions, weekly hour goals, per-subject task completion and weekly hours, safe deletion (keep or delete linked tasks and sessions)
- **Focus Timer:** focus, short break and long break modes; timestamp-based so it stays accurate in background tabs and survives a refresh; focus history
- **Analytics:** study hours, daily focus minutes, tasks completed, subject distribution, 4-week trend, completion rate, goal progress
- **Settings:** light/dark theme, validated timer durations (whole minutes, 1 to 120, long break not shorter than short break), JSON export/import, demo data, clear all data

| Study Planner | Analytics |
|---|---|
| ![Study Planner](docs/screenshots/planner.png) | ![Analytics](docs/screenshots/analytics.png) |

![Dashboard](docs/screenshots/dashboard.png)

More: `docs/screenshots/analytics-dark.png` (dark mode), `docs/screenshots/dashboard-mobile.png` (390px wide).
Screenshots were captured by an automated Chromium run against the production build with demo data, and regenerated for the current code.

## Tech stack
React 18, Vite 5, Tailwind CSS 3, React Router 6 (hash routing), Lucide React, Recharts. Pages are lazy-loaded. The Plus Jakarta Sans font is bundled with the app (via `@fontsource`), so no third-party requests are made. Dev tooling: Vitest, jsdom, Testing Library.

## Installation and development
Requires Node.js 18 or newer.
```bash
npm install
npm run dev        # http://localhost:5173
```

## Testing
```bash
npm test           # 50 automated tests (Vitest + jsdom)
```
The tests render the full app and drive it through its UI: tasks, subjects, planner (overlap detection, daily totals), timer, analytics, settings validation, import/export, persistence, navigation and first-run guidance. They run in jsdom, not a real browser. They include export (file name, contents, URL cleanup), export-to-import round trip, and rejection of malformed imports.

## Production build
```bash
npm run build      # outputs dist/
npm run preview    # serve the build at http://localhost:4173
```

## Deployment
FocusFlow is a static site. It uses hash routing and relative asset paths (`base: './'`), so it works on any static host and under a sub-path without server rewrites.

**Vercel**
1. Push the project to GitHub.
2. In Vercel choose *Add New → Project* and import the repository.
3. Framework preset: **Vite**. Build command: `npm run build`. Output directory: `dist`.
4. Click *Deploy*.

**GitHub Pages (included workflow)**
1. Push to a GitHub repository whose default branch is `main`.
2. In the repository go to *Settings → Pages* and set *Source* to **GitHub Actions**.
3. Push to `main`. `.github/workflows/deploy.yml` runs the tests, builds, and publishes `dist/`. The site appears at `https://<user>.github.io/<repo>/`.

**Any static host (Netlify, Cloudflare Pages, S3)**: run `npm run build` and upload the contents of `dist/`.

## Project structure
```
src/
  components/  Logo, Modal, StudyOverview
  context/     Store.jsx: all state and localStorage persistence
  layouts/     AppLayout: sidebar, top bar, toasts
  pages/       Landing, Dashboard, Tasks, Planner, Subjects, Timer, Analytics, Settings
  utils/       stats.js: date, time and aggregation helpers
  test/        Vitest suites
docs/screenshots/
```

## How persistence works
Tasks, subjects, sessions, focus history and settings are stored in one localStorage key (`focusflow:v1`); the running timer uses `focusflow:timer`. Data never leaves your browser and is not synced across devices or browsers. Corrupt or invalid stored data falls back to defaults, and invalid timer durations are repaired. Use *Settings → Export JSON* to back up and *Import JSON* to restore.

## Browser testing performed
Automated Chromium (Playwright, v157) runs against the production build: 51 checks at 1280×800 and 390×844 (landing, dashboard, tasks, planner, timer including a real completed session and refresh-restore, analytics, dark mode, sidebar, mobile drawer, overflow on all 8 routes), plus 20 checks covering a real file download of the export, clear-then-import round trip, malformed import rejection, corrupted stored data, bundled-font loading, absence of third-party requests, and touch emulation (taps, minimum target size 32 px). All passed with no console errors.

**Not tested:** Firefox and Safari/WebKit (not installed in the test environment), real phones or tablets (touch was emulated in Chromium), and the GitHub Pages workflow on GitHub. See the checklist below.

## Manual browser testing checklist
Run `npm run dev` and open it in Chrome. Repeat at desktop width and in DevTools device mode (about 390 px wide), with the Console open.
- [ ] Landing: Get started opens the dashboard; Explore features scrolls to the features
- [ ] Dashboard (first run): the three-step guide shows; Load demo data fills every section
- [ ] Tasks: add (try empty title), edit, complete, delete, search, filters, sorting; overdue tasks show in red
- [ ] Subjects: add, edit, delete keeping tasks, delete removing tasks and sessions
- [ ] Planner: add sessions; an overlapping one shows a warning; daily hours are right; Next/Previous, Today and Day view work
- [ ] Timer: start, pause, resume, reset; refresh while running and confirm it resumes; set focus to 1 minute and confirm a session is logged
- [ ] Export JSON downloads `focusflow-YYYY-MM-DD.json`; open it and check it has your data (**especially in Firefox and Safari, which are untested**)
- [ ] Settings: clear a duration field (it stays empty while editing); enter 0 or text (message shown, old value kept); export, then import the file; clear all data
- [ ] Analytics: charts match your data and update after changes
- [ ] Dark mode on every page; the choice survives a refresh
- [ ] Mobile: menu drawer opens and closes; no horizontal scrolling on any page
- [ ] Console shows no errors
- [ ] Repeat the pass above in Firefox and Safari, and on a real phone (tap targets, drawer, date and time pickers)

## Known limitations
- Data lives in one browser on one device; clearing site data deletes it. Export regularly.
- "Study hours" count scheduled sessions, not time actually studied.
- Tasks completed before completion dates were recorded are missing from the completion chart.
- Overlapping sessions are warned about, not blocked.
- Delete confirmations use the browser's native dialogs.
- The export contains tasks, subjects, sessions, focus history and settings, not a timer that is currently running.
- Imports are validated: files with malformed tasks, subjects, sessions or focus entries are rejected whole.
- Browser testing was done in Chromium only. Firefox, Safari and real touch devices are untested.
- The GitHub Pages workflow has not been run on GitHub. Its steps (`npm ci`, `npm test`, `npm run build`) were run locally in a clean copy and the YAML parses, but deployment itself is unverified.

## Suggested repository details
Name: `focusflow-study-planner`. Description: *A private, browser-based student planner with tasks, a weekly study schedule, Pomodoro timer and analytics, built with React, Vite and Tailwind CSS.*

## Android APK (GitHub Actions)

The Android APK workflow is in `.github/workflows/android.yml`. Push to `main` or run it manually from **GitHub → Actions → Build FocusFlow Android APK → Run workflow**. When it succeeds, download the `FocusFlow-Android-APK` artifact from that workflow run. It contains a debug APK for installation/testing; it is not a Play Store-signed release.

The workflow installs Capacitor tooling in CI, builds the Vite site, creates the Android platform project if it is absent, synchronizes the web assets, and runs Gradle `assembleDebug`. The Capacitor settings are in `capacitor.config.json`.
#   f o c u s - f l o w - v 2  
 