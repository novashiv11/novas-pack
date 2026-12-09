# Nova's Pack

**Nova's Pack: level up together.** A free, private app for everyone who loves animals. Log your pet's day in one tap, train with short reward-based sessions, keep health records, and watch real progress add up. No account, no ads, and your data stays on your phone.

Created by **Shiv** ([@novashiv11](https://github.com/novashiv11)) and Nova, a German Shepherd ([@novathehumanhandler](https://www.instagram.com/novathehumanhandler/)). See [CREDITS.md](CREDITS.md).

**Live app:** https://novashiv11.github.io/novas-pack/ (open it in Chrome or Safari, then add it to your home screen). Android APK: [releases](https://github.com/novashiv11/novas-pack/releases/tag/android).

## What it does
- **Today:** your pet's real day as a checklist (meals, walk, play, training, medicines, your own items). One tap logs it, and it learns when things usually happen. Your own photos become Memories.
- **Train:**
  - Reward-based skills for dogs (including 12 advanced ones), cats and rabbits, each with drawn step pictures and honest level checks.
  - Challenge mode (distance, duration, distraction) and 16 short Academy lessons.
  - **Know your pet:** what motivates them, which sets the rewards, session length and first skills.
- **Health:**
  - Vaccines, preventives and medicines with reminders.
  - Food, poop and weight logs, and a vet summary.
  - A calm, vet-first "Unwell" checklist. It never diagnoses and never gives doses.
- **Share:**
  - "Today's story" and the week recap as Instagram-ready cards.
  - A Pack Card.
  - XP is never earned for sharing.
- **Private by design:** data lives on the device (IndexedDB), with backup, export and delete. There's no server, no tracking and a strict Content-Security-Policy. An optional daily nudge (Android) runs on the phone.

## What's here

| Path | What it is |
|---|---|
| `index.html`, `app.css`, `js/`, `data/` | The app (PWA, data on the device). Spec: `docs/spec-v2-levelup.md`. |
| `android/` | The Android app (opens the web app full screen). See `docs/android-app.md`. |
| `clips/` | Training clips: add `<skill-id>.mp4` (e.g. `recall.mp4`) and they appear in the app. |
| `privacy.html` | Full privacy notice. |
| `site.css`, `site.js` | Shared styles; `site.js` holds the Pack Card challenge rotation and streak logic. |
| `img/` | Nova's photos in use, the share image (`og-level-up.jpg`, made from `docs/og-src.html`), the Nova illustration and the QR code (`brand/`). |
| `fonts/` | Self-hosted Bricolage Grotesque and Plus Jakarta Sans (SIL Open Font License). |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | Site icons. |
| `card.html`, `card.js` | Pack Card maker (runs on the visitor's device). |
| `docs/STATUS.md` | What's live, what's next, and what's waiting on Shiv. |
| `docs/decisions.md` | Decision log and open items for Shiv. |
| `_archive/` | Old prototype and old docs. Never published. |
| `_config.yml` | Tells GitHub Pages to publish only the site, not the docs. |

## Turn the site on (GitHub Pages)

1. In this repo, tap **Settings** (on a phone: the **⋯** menu, then **Settings**).
2. In the left menu, tap **Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Under **Branch**, choose **main** and **/ (root)**, then tap **Save**.
5. Wait 1–2 minutes and open https://novashiv11.github.io/novas-pack/

## After changing any app file

Bump `VERSION` in `sw.js` (and add any new JS file to its precache list), so installed phones fetch the new version.
