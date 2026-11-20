# Kharcha

Personal bucket-based expense tracker. Split your money into buckets (company, savings, monthly personal), log what you spend, and see what's left in each.

- Plain static files: `index.html`, `sw.js`, `manifest.webmanifest`, icons. No build step.
- Data lives only in the browser's localStorage on your device. Export a backup from Settings.
- Works offline once opened (service worker) and installs to the iPhone home screen via Safari → Share → Add to Home Screen.

Run locally: `python3 -m http.server 8080`, then open http://localhost:8080
