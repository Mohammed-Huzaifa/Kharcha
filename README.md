<p align="center"><img src="brand/icon.svg" width="96" alt=""><br><img src="brand/wordmark.svg" height="56" alt="kharcha"></p>

Personal envelope budgeting. Give every rupee a job.

Split your money into envelopes (company, savings, monthly personal), log what you spend, and see exactly what's left in each.

- **Envelopes** with optional monthly budget (shows a daily allowance) or savings goal (shows progress)
- **Spent / Added / Move** entries, with categories, notes, dates and one-tap repeats of past notes
- **Activity**: month-by-month history, search, envelope filter, day totals
- **Insights**: daily spending chart, month-over-month change, breakdown by category and envelope
- New-month prompt to add an envelope's budget, undo on every change, light/dark theme
- Data lives only in the browser's localStorage on your device. Export a backup from Settings.
- Works offline (service worker); add to the iPhone home screen via Safari → Share → Add to Home Screen.

Plain static files, no build step: `index.html`, `app.css`, `app.js`, `sw.js`, `manifest.webmanifest`, icons, `fonts/` (Instrument Serif, OFL).

Run locally: `python3 -m http.server 8080`, then open http://localhost:8080
