# Lanka A/L Study Planner (Bio & Maths Stream) — Offline-First PWA

## Quick Start
1. `npm install`
2. `npm run build && npm start` (or `npm run dev` for development)

## Installing Offline on Older Phones
- **iPhone 6 / iOS 12 Safari**: Open the app URL in Safari, tap the **Share** icon, and choose **Add to Home Screen**. In Settings inside the app, set **Glassmorphism Effect → Off (Solid)** and **Animations → Off** for smooth 60fps performance.
- **Android 6+ Chrome**: Tap the **⋮ Menu** and select **Add to Home screen / Install App**.

## Features Included
- Full Service Worker (`public/sw.js`) + Web App Manifest (`public/manifest.json`)
- Permanent offline storage (`localStorage` + `IndexedDB` mirror) + JSON Backup Export/Import
- Trilingual UI & 32 offline A/L motivational quotes (Sinhala, English, Tamil)
- Schedule & Web Notifications + offline Web Audio API chime
- Pomodoro / Stopwatch timer, Manual Logger, Study Calendar & Subject Bar Chart
- NIE Syllabus Checklist, 2015–2025 Past Paper Marks Tracker, Formula Vault & Online-only Sri Lankan A/L Resource Links
- Google Gemini Pro (`gemini-2.5-pro` / `gemini-1.5-pro`) Study Plan Generator & Trilingual A/L Doubt Solver Chat
