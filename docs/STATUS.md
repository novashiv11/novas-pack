# STATUS: read this first after any restart or usage limit

The **co-captain** (Claude, the main session) updates this file after every step and commits it, so no work is lost when a session stops or hits a usage limit. The full backlog is in `docs/crq.md` and decisions are in `docs/decisions.md`.

**Last updated:** 8 Dec 2026 (v14 pro pass + Know your pet live).

## How we never lose work
1. Every request from Shiv goes into `docs/crq.md` first, with an ID, before any work starts.
2. Work ships in small commits pushed to `main` and the session branch. Nothing waits until the end.
3. This file always lists **Now**, **Next** and **Waiting on Shiv**.
4. Agents write into files in the repo (never only into chat), and the co-captain commits their work as soon as each agent finishes.
5. If an agent dies at a limit, its CRQ goes back to "Planned" here, along with whatever partial files it left.

## 6 Nov 2026: usage diet
- `CLAUDE.md` cut from 8.5 KB to ~3.5 KB and no longer sends sessions to the two big briefs; 18 superseded docs moved to `_archive/docs-v2/`; `.claude/settings.json` blocks reading `_archive/`. Saves roughly 30–40 KB of reading per new session.
- Next perf idea (not started): merge the v7/v8/v9 CSS layers (326 KB, 15 files) into one trimmed file.

## Now (7 Nov): v12 live

| Version | What shipped |
|---|---|
| v6 (14 Oct) | The daily loop: the Today checklist with a ring and Day complete, "+" from every main screen, 4 tabs, a reminder in onboarding (`_archive/docs-v2/v6-architect-review.md`) |
| v7 (14 Oct) | Duolingo-grade screens from 5 agents: skills path, sticker album, lesson player, health dashboard, profile-style More, Mission complete (`_archive/docs-v2/v7-duolingo-screens.md`) |
| v7.1 | The XP bar fills, the next row pulses, Home extras folded, meals a day in onboarding |
| v7.2 | Your own checklist items (e.g. eye drops), the training row names this week's skill, a step-by-step flow for the 2nd pet |
| v7.3 (15 Oct) | "Do it for them" replaces the old 1% wording (CRQ-001); the pet row fades at the edge when it scrolls; Train for hens, horses and other pets with no skills yet points to stamps and lessons; a stamp and its badge or level-up share one screen; old Home code removed |
| v8.2 (15 Oct) | "Feel" pass (CRQ-052, `_archive/docs-v2/v8-feel.md`): the pet is the hero of Today (time-of-day sky, ring, mood), a colour per kind of care, soft depth, glass bars, app-like slides, a compact toast. QA: 2 Major fixed |
| v8.3 (15 Oct) | Same feel on Train, Health and More: Nova's line as a compact pill, light segmented controls, a featured quest card, a sky on the profile, soft cards everywhere |
| v8.4 (15 Oct) | Juice: a soft tick sound on logs, a little tune for wins (Sounds switch in More), sparks from a finished row; Welcome in the same sky as Today |
| v8.5 (15 Oct) | Tap a done Today row (or long-press any row) to see today's entries, change one, or log another; medicines show no "log another" |
| v8.6 (15 Oct) | "Bran's week" recap: a Home card on Sunday and Monday, More → This week, real numbers only, share as a Story |
| v8.7 (15 Oct) | Photo moments: a photo on walks, play, training and eggs (shrunk, location removed, stays on the phone); a polaroid on Today; photos in the week recap |
| v9 (16 Oct) | 5 agents in parallel (`_archive/docs-v2/v9-agents.md`): sky onboarding and Welcome-to-the-pack, Train path/skill/Academy/sticker album, Health hero with weight sparkline, Memories photo page, swipe-down sheets, sky Mission/Day complete |
| v9.1 (16 Oct) | Advanced training: 6 new dog skills (heel, distance down, emergency stop, go to bed, find it, roll over) with ladders and badges; the + tucks away on scroll |
| v10 (16 Oct) | Pro training: pictures and level-check questions for the Advanced skills, Challenge mode (the 3 Ds) from level 2, 3 new Academy lessons |
| v11–v11.2 (16–17 Oct) | One tap, not typing (chips, autocomplete, usually-now); cat and rabbit skills; QA fixes; train first, log after (Skip the timer) |
| v12 (7 Nov) | "📸 Today's story" on Today: real logs become a Story card ("Day 4 of Heel", today's photo, walk/training minutes) plus caption with @novathehumanhandler. No XP for sharing |
| v12.2 (27 Nov) | Security check before sharing the link. No secrets or keys in files or history; the workflow runs only on Shiv's pushes; all text is rendered as text (no HTML injection); backup import accepts only safe image data. Added a Content-Security-Policy to the app and Pack Card. Fix: walk/play/training photos are now kept in backups |
| v13 (7 Dec) | Less text: compact Today hero (photo left, half the height, list visible), no "+" circles on rows, one-pet top bar shows just the photo; Train quest is one row (skill, minutes, Start), Nova bubble and level-check banner only for new pets; fixed a double-transition console error |
| v13.x (7 Dec) | Copy diet (18 longest strings), phone ergonomics (16px fields, keyboard resize, no tap delay, no pull-to-refresh), Home + moved into Today header |
| v14 (8 Dec) | Pro pass from the designer audit (docs/v14-pro-audit.md) by 4 builders: tap circles on Today rows, real hero fact, slim Home (117 words) and Welcome; Train folds, one-block skill page, Coach honesty fix; Health 338→134 words, Unwell 1,348→283 (vet-first kept), Mission shows your pet + real progress; 6 more Advanced dog skills (back up, leg weave, go round, whistle recall, calm passing, café settle); "Know your pet" evaluation (#/know) with rewards, session length, start skills and kind tips |
| v14.x (8 Dec, autonomous batches) | Know your pet drives training (weekly skill, reward tip, session length) and asks again after 90 days; Send feedback (Instagram DM); Mission shows your pet; fixed negative session count; heel pictures; focus on challenge toggle; Academy ranks folded, Adventures one XP note, past sessions folded; share-card code loads only when sharing; Nova only where it helps (no empty Today-so-far, no repeated empty states); accessibility scan 0 violations (WCAG 2.2 AA, 15 screens, light/dark) |
| QA v14 (8 Dec) | Independent QA agent, all journeys at 390/360 light/dark: 0 Critical, 0 Major. Fixed minors: timer length now follows the Know-your-pet plan everywhere; one-line log toast on small phones; Train under 2 screens (oversized fold arrow) |
| v15 (9 Dec) | Daily nudge without a server (opt-in, More): Android installed app uses Periodic Background Sync; in the evening, if nothing was logged today, one kind notification (once a day, checked on the phone, nothing sent anywhere). iPhone/other: says so and points to the calendar reminder. Welcome screen offers Know your pet |
| v15.x (9 Dec) | First-run for shared-link visitors: Welcome says what it does (log in one tap, train in 1 minute, health and vet notes); day-1 training row in plain words; Tell a friend; README rewritten |
| Tests (11 Dec) | A real test suite in the repo: `npm test` = unit (XP caps, ranks, progress maths, content completeness, no dose wording) + offline-cache check + end-to-end journeys (2 phone sizes, light/dark, Undo, Know your pet, log-after, challenge, backup validation, injection probes) + axe WCAG 2.2 AA. GitHub Actions runs it on every push. Mutation-tested: it catches broken taps and broken logging |

Tests: 27 game tests pass; smoke runs at 320 px light and 390 px dark with no errors, no sideways scroll and no small targets.

## Waiting on Shiv (his call, no rush)
- **CRQ-019:** full name and an app email for the privacy page (Shiv: not yet).
- **CRQ-018:** Google Play ($25), only if he wants the Play Store. Before that, add the `ANDROID_KEYSTORE_PASSWORD` secret for a stable key (`docs/android-app.md`).
- **CRQ-050:** the Reddit post (link the website, not the APK).
- **Outreach:** the vet and business emails (`docs/outreach-prompt.md`).
- **CRQ-038:** "people near you" walk groups. Parked: it needs a server and goes against online-only.
- **CRQ-023:** Learn with Nova paid content (milestone-gated).
- **CRQ-039/041:** the vet partner price is live on sponsor.html. Check tax/VAT and any outside-work rules that apply to you before the first paid deal.

## Done today (11 Oct)
Android APK · link preview image · launch kit · Do it now (1-minute win, plan, week dots, stickers, fresh start) · simple steps for kids · 20-user test, with the critical bug and most majors fixed · level check · talk buttons · feeding guide · media slots · art studio · psychology research · CRQ list · agent-org prompt.
