# v14 "Pro" audit (7 Dec 2026)

26 screens, 390×844, light/dark, 08:15/19:30, 6 days of seeded logs. 0 console errors, no sideways scroll. Words on screen: Home 196, Train 658, Skill 333, Health 338, **Unwell 1,348**. Train is 6 screens tall.

## 1. Verdict
- Every screen says things 2–3 times: hero, Nova bubble, then a card with the same fact.
- No screen has one obvious next action (the skill page has 3 buttons, Welcome has 5).
- Too many currencies (levels, rank, stickers, stamps, badges, quests, week dots), so none feels like progress.
- Parts don't match: 4 primary button styles, 3 kinds of tab, every card a different tint.
- Today rows *are* one tap but don't look it, and nothing changes from morning to evening.

## 2. Top 15 changes, ranked by impact

1. **Today rows: show the tap** (P1, `today.js` rowTile, `v9-home.css`). *Problem:* the rows look like labels, so "one tap" goes unseen. *Fix:* put a 44px empty circle (`.td-check`) on the right of each row. It fills and ticks on tap (Meals: 2 mini circles). Replace the "NEXT" pill with a 2px `--spruce` outline. Fix the "+5 XP" chip floating over the Walk row. + sheet (`logSheet`): top 3 as large tiles, the other 7 small.
2. **A real reason to open, morning and evening** (P1, `today.js` greeting/dayComplete). *Problem:* the hero line is generic ("Still time to give Nova a good day."). *Fix:* make the hero line one real fact. Before 12:00: "Yesterday: 2 walks · 60 min". After 17:00: "Today: 2 walks · 1 session". Training row subtitle: "Recall · 1 more to Level 1 check". Day complete reveals today's sticker ("Sticker 7 is yours") beside a "Tomorrow: ?" silhouette. No loss wording.
3. **Home below the list** (P1, `home.js` home()). *Problem:* 5 stacked extras (stats card, Today so far, "Nova: level 3", weekly quests, backup nudge). *Fix:* keep alert, Today, recap (Sun/Mon), Today so far (3 lines). Level → More. Backup nudge only after 14 days and 20 logs.
4. **Top bar** (P1, `app.js` drawChrome, `home.js` statPills). *Problem:* 3 unlabelled pills (1/7 ★3 🍪6), and an add-pet "+" right beside the log FAB "+". *Fix:* avatar + name, one pill "⭐ Lv 3". No add-pet chip with 1 pet (More → Pets).
5. **Nova speaks less** (all teams). *Problem:* Nova on every screen is wallpaper. *Fix:* only Home hero, empty states, celebrations. Remove from the Health tabs (`health.js:66`, all 4 tabs), Adventures (`adventures.js:24`), Academy (`trainer.js:64`) and the skill page's "No sessions" line.
6. **Health hub** (P3, `health.js`). *Problem:* the hero, Nova's pill and the Due soon card all say "all caught up". *Fix:* the hero says it once ("All caught up"). Delete the empty Due soon card (`:196`) and the pill. Order: tiles, weight, care routine (folded).
7. **Unwell** (P3, `health.js` ~400–420). *Problem:* 1,348 words; red-flag list open by default; vet card on both Unwell and Vet. *Fix:* fold "When to call your vet"; symptom tiles first, sticky "Check". Vet card → one "📞 Call vet" button once saved. Keep the vet-first line.
8. **Skill page** (P2, `training.js` 195–215). *Problem:* 3 buttons (gold, outline, blue); the level fact said 3 ways. *Fix:* one block, "Level 0 → 1 · 3 of 3 sessions ✓". One sticky primary, "Start · 5 min", which becomes "Level 1 check" when ready. Logging a past session becomes a text link.
9. **Train tab** (P2, `training.js`, `v9-train.css`). *Problem:* 5,290px: 30 nodes, quests, practice weeks, how-to. *Fix:* expand only the current section; others are one-line cards ("Section 2 · Next steps · 0/6"). Quests → 3 pips in the quest card. "How levels work" → a "?" icon.
10. **One name, one number** (P1 `today.js`, P2 `training.js`, P3 `gameui.js` timer title). *Problem:* "1-minute Loose lead" (Home) vs "5 min" (Train, timer); "Come when called" vs "Recall". *Fix:* `G.SHORT` names and `data/skills.js` minutes everywhere; Today subtitle "1 min counts".
11. **Academy** (P2, `trainer.js`). *Problem:* rank ladder, XP table and 3 charts bury the lessons. **Honesty bug:** `trainer.js:79` says "Coach rank (1,000 XP)", but `game.js:31` sets Coach at 2,500 XP + 5 lessons. *Fix:* rank one-liner, then lessons; table and charts behind "See your numbers". Correct the threshold.
12. **One component kit** (P3, `v9-ui.css`). *Problem:* blue, gold, outline and underlined links all act as primaries; random card tints. *Fix:* `.btn-blue` is the only primary, one per screen; gold only on Mission/Day complete. `.linkish`: no underline, 600, `--spruce`. Neutral cards; colour only in the icon disc. One section header (20px Bricolage + optional action). Spacing 8/12/16/24.
13. **Welcome** (P1, `welcome.js` 236–288). *Problem:* 5 actions, a 3-step strip, and "Tap me. Go on." *Fix:* mascot, headline, "Add my pet", "No pet yet"; Restore and Privacy as small links. Drop the Pack Card link (it's in More).
14. **Mission complete** (P3, `gameui.js` 153–200). *Problem:* shows Nova, not your pet; "NEW BADGE / New badge: First step"; footer hides the week dots. *Fix:* pet photo; "🐣 First step"; real-progress line "Recall: 1 of 3 to Level 1".
15. **Collections copy** (P3 `more.js`/`journal.js`, P2 `adventures.js`). *Problem:* every page opens with an explainer. *Fix:* one short subtitle each (table).

## 3. Copy diet

| # | File:line | Now | New |
|---|---|---|---|
| 1 | welcome.js:240 | Tap me. Go on. | *(delete)* |
| 2 | welcome.js:251 | One minute a day. Free, private, no account. | One minute a day. Free. |
| 3 | welcome.js:124 | For the home screen. Skip it if you like, you can add one later. | Optional. |
| 4 | welcome.js:136 | Tap each one as you do it… That's the whole game. | Tap it when it's done. |
| 5 | welcome.js:142 | Medicines you add show up here… | *(delete)* |
| 6 | today.js:268 | Evening, Shiv! Still time to give Nova a good day. | Today: 2 walks · 1 session *(real counts)* |
| 7 | gameui.js:180 | 1 of 3 days wins the week | Week: 1 of 3 days |
| 8 | today.js:434 | One tap logs it now. Undo or add details after. | *(delete)* |
| 9 | health.js:83 | Add vaccines to see what's due. | Add vaccines |
| 10 | health.js:196 | Nothing due right now. Dates show here… | *(delete the card)* |
| 11 | health.js:413 | Tell me what you've noticed… your vet does. | Pick what you see. We'll say if it's vet time. |
| 12 | health.js:319 | Add it once, and it's one tap away when it matters. | One tap when it matters. |
| 13 | health.js:474 | Suggestions only. Track the ones you do… | Track the ones you do. |
| 14 | food.js:73 | What does Nova eat? Add the food you use now… | What does Nova eat? |
| 15 | training.js:208 | Ready for level 1? One honest question first. | *(button: "Level 1 check")* |
| 16 | training.js:212 | Already did one? Log it | Log a past session |
| 17 | gameui.js:455 | Closing this logs nothing. Treats, toys and praise only. | Treats, toys, praise. |
| 18 | trainer.js:64 | 1 to 2 minutes each, reward-based… +40 XP, once. | 2-min lessons · +40 XP each |
| 19 | trainer.js:79 | At Coach rank (1,000 XP), Nova shows how… | At Coach rank: how pros qualify. *(threshold from RANKS)* |
| 20 | more.js:270 | 6 days of showing up… Never lost, never bought. | 6 days together. One sticker a day. |

Also: `journal.js:104` → "One line is plenty."; `recap.js:32` → "1 day together. Monday's a fresh start."; `adventures.js:24` → "1 of 31 stamps"; `more.js:241` → *(delete)*.

## 4. Workstreams (each file has exactly one owner)

**P1: Home, Today, Welcome, chrome.** #1–4, 13; Home parts of #5, #10. Copy 1–8. Files: `js/app.js`, `js/views/today.js`, `home.js`, `welcome.js`, `ready.js`, `doitnow.js`, `js/sharecard.js`, `js/scenes.js`, `data/quotes.js`, `data/scenes.js`, `index.html`, `css/v9-home.css`.

**P2: Train, skill, Adventures, Academy.** #8, 9, 11; Train parts of #5, #10, #15. Copy 15, 16, 18, 19, `adventures.js:24`. Files: `js/views/training.js`, `trainer.js`, `adventures.js`, `placement.js`, `challenge.js`, `js/game.js` (copy only, no XP rules), `data/skills.js`, `data/academy.js`, `data/adventures.js`, `data/easysteps.js`, `data/media.js`, `css/v9-train.css`.

**P3: Health, More, shared kit, sheets, Mission.** #6, 7, 12, 14; timer part of #10; Health/More parts of #5, #15. Copy 9–14, 17, 20, extras. Files: `js/views/health.js`, `food.js`, `more.js`, `journal.js`, `recap.js`, `gameui.js` (timer + Mission), `parts.js`, `studio.js`, `js/forms.js`, `js/logic.js`, `js/util.js`, `js/sound.js`, `js/cartoon.js`, `data/care.js`, `data/stickers.js`, `css/v9-ui.css`, `css/v9-health.css`, `css/v9-more.css`, `css/studio.css`, `css/visuals.css`.

**Frozen (nobody edits):** `js/state.js`, `db.js`, `ics.js`, `install.js`, `sample.js`, `app.css`, `site.css`, `css/v7-*.css`, `css/v8-feel.css`, `card.*`, `privacy.html`. `sw.js`: the co-captain bumps `VERSION` once, after merging. `v9-ui.css` loads last: P3 uses plain class selectors; P1/P2 override with a screen scope (`.td …`, `.tq2 …`).

## 5. Definition of done
- 390×844, light/dark, 08:15/19:30: 0 console errors, no sideways scroll, tap targets ≥44px.
- Words in `main`: Home ≤120, Train ≤250, Skill/Health ≤180, Unwell ≤300, Academy ≤200.
- Exactly one `.btn-blue` visible per screen; gold only on Mission and Day complete.
- With seeded data: Train ≤2 screens, Home ≤1.3.
- Every Today row logs in one tap; Undo works.
- Same skill name and minutes on Today, Train, skill page, timer.
- Coach threshold matches `RANKS`; 27 game tests pass; every number is from real logs.
- No new XP sources, streak-loss wording or doses; vet-first line kept.
- Reduced motion respected; STATUS and CRQ updated.
