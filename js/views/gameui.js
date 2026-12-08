// Level up together: the shared game UI. Builds the game context from the diary, caches the derived numbers
// (js/game.js) between changes, and owns the calm reward moments: "+10 XP" in toasts, level-up and badge
// celebrations, the session timer, the honest self-check and the skill picker. Plus small widgets (bars, rings, pips).

import { EASY } from "../../data/easysteps.js";
import { STEP_PHOTOS } from "../../data/media.js";
import { SCENES } from "../../data/scenes.js";
import { scene } from "../scenes.js";
import { stampsFor } from "../../data/adventures.js";
import { S, pet, save, remove, refresh, realPets, UI } from "../state.js";
import { h, put, em, uid, sheet, toast, motionOK, buzz, isoDate, todNow, skyLayer } from "../util.js";
import { skillsFor } from "../logic.js";
import { setLogHooks, eventSheet, saveError, speciesOf } from "../forms.js";
import * as G from "../game.js";
import { NOVA } from "./parts.js";
import { sound } from "../sound.js";
import * as KNOW from "./know.js";

// ---------- derived game state (cached until the next change or a new day) ----------
export function ctxFor(p) {
  return {
    pet: p, skills: skillsFor(p).map((s) => ({ id: s.id, title: s.title, minutes: s.minutes, level: s.level })),
    events: S.events.filter((e) => e.petId === p.id), adventures: S.adventures.filter((a) => a.petId === p.id),
    checks: S.skillChecks.filter((c) => c.petId === p.id), stamps: stampsFor(S.content.STAMPS || [], p.species), now: Date.now(),
    exclude: ((S.settings.notForUs || {})[p.id]) || [], focus: (S.settings.focus || {})[p.id] || null,
  };
}
let cache = { key: "", map: new Map(), trainer: new Map() };
function fresh() {
  const key = `${S.rev}|${G.dayKey(Date.now())}`;
  if (cache.key !== key) cache = { key, map: new Map(), trainer: new Map() };
  return cache;
}
/** Everything about one partner: level, XP, stats, skills, stamps, badges, quests. */
export function gameOf(p) {
  const c = fresh();
  if (!c.map.has(p.id)) c.map.set(p.id, G.analyze(ctxFor(p)));
  return c.map.get(p.id);
}
/** The sample lives in its own world: its progress never counts towards your real trainer rank. */
export function worldPets(p = pet()) { return p && p.sample ? S.pets.filter((x) => x.sample) : realPets(); }
export function lessonIds() { return (S.content.LESSONS || []).map((l) => l.id); }
export function trainerFor(p = pet()) {
  const c = fresh();
  const world = p && p.sample ? "sample" : "real";
  if (!c.trainer.has(world)) c.trainer.set(world, G.trainerOf(worldPets(p).map(gameOf), S.academy, lessonIds()));
  return c.trainer.get(world);
}
export function trainerName() { return (S.settings.trainerName || "").trim() || "You"; }
export function snap(p = pet()) { return p ? G.snapshot(gameOf(p), trainerFor(p)) : G.snapshot(null, null); }
export const skillName = (sk) => G.SHORT[sk.id] || sk.title;

// ---------- rewards ----------
/** "+10 XP" for a toast, from two snapshots. */
export function xpText(before, after, ev) {
  const pd = after.xp - before.xp, td = after.trainerXp - before.trainerXp;
  if (pd > 0 && td > pd) return ` +${pd} XP, +${td} trainer XP.`;
  if (pd > 0) return ` +${pd} XP.`;
  if (td > 0) return ` +${td} trainer XP.`;
  if (ev && ev.type === "walk") return " (Up to 2 walks a day count for XP.)";
  return "";
}

/** What changed between two snapshots, as celebration lines. */
function changes(p, a, before, after) {
  const items = [];
  for (const [id, L] of Object.entries(after.skills)) {
    const was = before.skills[id] || 0;
    if (L > was) {
      const sk = (S.content.SKILLS || []).find((s) => s.id === id) || { id, title: id };
      items.push({ emoji: "⭐", tag: "Skill level up", title: `${skillName(sk)} reached level ${L}: ${placeFor(id, L).short}.`, text: "Nova approves.",
        share: { kind: "level", title: `Level ${L}: ${skillName(sk)}`, sub: `Now ${placeFor(id, L).short}`, emoji: sk.emoji || "⭐" } });
    }
  }
  for (const b of a.badges) {
    if (b.earned && !before.badges.has(b.id)) items.push({ emoji: b.emoji, badge: true, tag: b.name, title: b.name, text: b.kind === "skill" ? `${p.name} reached level ${G.SKILL_BADGE_LEVEL}: ${placeFor(b.skill, G.SKILL_BADGE_LEVEL).short}. Real progress.` : `${b.need}: done. That's showing up.`,
      share: { kind: "badge", title: b.name, sub: "New badge", emoji: b.emoji } });
  }
  if (after.level > before.level) items.push({ emoji: "🎉", tag: "Level up!", title: `${p.name} reached level ${after.level}`, text: "Small steps, adding up.",
    share: { kind: "level", title: `Partner level ${after.level}`, sub: "Small steps, adding up", emoji: "🎉" } });
  if (after.weekAll && !before.weekAll) items.push({ emoji: "🗓️", tag: "Week won", title: "All 3 weekly quests done", text: `+${G.XP.weekBonus} bonus XP for ${p.name}. That's a good week.`,
    share: { kind: "week", title: "All 3 weekly quests", sub: "That's a good week", emoji: "🗓️" } });
  if (after.rank !== before.rank && G.RANKS.findIndex((r) => r.id === after.rank) > G.RANKS.findIndex((r) => r.id === before.rank)) {
    const r = G.RANKS.find((x) => x.id === after.rank);
    items.push({ emoji: "🏅", tag: "Rank up", title: `App rank: ${r.name}`, text: "A learning milestone in the app, not a qualification. Still: well done, you." });
  }
  return items;
}

/** Show the calm celebration for whatever changed. Confetti only for badges, and only if motion is OK.
 *  lead: the thing just done (e.g. a stamp) as the first tile, so it and its badge share one screen. True if shown. */
export function celebrateDiff(p, before, after, lead = null) {
  if (!p || S.settings.careOnly) return false;
  const items = changes(p, gameOf(p), before, after);
  if (!items.length) return false;
  if (lead) items.unshift(lead);
  setTimeout(() => celebrate(items, p), 250);
  return true;
}

/** "📸 Share this win": the trophy card (Story size) for a real pet. Never for the sample, which isn't anyone's win. */
export function shareWinBtn(p, win, k = "share-win") {
  if (!p || p.sample || !win) return null;
  return h("button.btn.btn-line.wide", { type: "button", "data-k": k, onclick: async () => {
    try { const m = await import("../sharecard.js"); m.openTrophyCard({ pet: { name: p.name, photo: p.photo, icon: p.icon, species: p.species }, date: Date.now(), ...win }); }
    catch { toast("Couldn't open the card. Try again."); }
  } }, em("📸"), " Share this win");
}

// Celebrations never stack: while one is open, a second one waits and joins the next screen.
const celeQueue = [];
function flushCele() {
  if (!celeQueue.length) return;
  const q = celeQueue.splice(0);
  setTimeout(() => celebrate(q.flatMap((x) => x.items), q[0].p), 250);
}
/** The wins as tiles (badge, level-up, quest week, rank), shared by the celebration sheet and Mission complete. */
function achievementList(items, single = false) {
  return h("ul.mc-ach", { "data-k": "cele-list" }, items.map((it, i) => h(`li${it.badge ? ".is-badge" : ""}`, { style: `--i:${i}` },
    h("span.mc-ach-em", { "aria-hidden": "true" }, it.emoji),
    h("span.mc-ach-t", it.tag ? h("small", it.tag) : null, !single && it.title !== it.tag ? h("b", it.title) : null, h("span", it.text)))));
}
/** v9: Nova in the time-of-day sky (the same sky as Today's hero), with rays behind her; extra lines sit under her. */
function heroNova(size = 96, pet = null, ...under) {
  return h(`div.stage.ui-sky.mc-sky.tod-${todNow()}`, skyLayer(),
    h("div.mc-hero", h("div.mc-rays", { "aria-hidden": "true" }), pet && pet.photo ? h("img.disc.mc-nova", { src: pet.photo, alt: "", width: String(size), height: String(size) })
      : pet && (pet.icon || !pet.sample) ? h("span.disc.mc-nova.mc-emoji", { "aria-hidden": "true" }, pet.icon || speciesOf(pet.species).emoji)
        : h("img.disc.mc-nova", { src: NOVA, alt: "", width: String(size), height: String(size) })),
    ...under);
}

export function celebrate(items, p = null) {
  if (document.querySelector("dialog.cele[open]")) { celeQueue.push({ items, p }); return; }
  sound("win");
  const title = items.length === 1 ? items[0].title : "Look at you two";
  const { dlg } = sheet(title, (body, close) => {
    put(body,
      heroNova(88),
      achievementList(items, items.length === 1),
      h("div.mc-btns",
        h("button.btn.btn-gold.wide", { type: "button", autofocus: true, "data-k": "cele-continue", onclick: close }, "Carry on"),
        shareWinBtn(p, (items.find((i) => i.share) || {}).share)));
  }, { onClose: flushCele });
  dlg.classList.add("cele");
  dlg.querySelector(".btn-gold").focus();
  buzz(20);
  if (items.some((i) => i.badge)) confetti();
}

/**
 * "Mission complete": the Duolingo-style lesson-complete screen after a session. Nova pops in, then three stat
 * tiles (XP counts up, time, mood), the week dots, and (first log of the day) the sticker. Any level-up, badge,
 * quest week or rank-up from this session joins the SAME screen as extra tiles, so nothing stacks.
 * opts: { title, name, line, minutes, mood, xp, bonus, firstToday, more, win } where more() starts 4 more minutes.
 */
export async function missionComplete(p, before, after, { title, name, line, minutes, mood, xp, bonus, firstToday, more, win, skillId } = {}) {
  if (S.settings.careOnly) { toast("Session logged. Nice one."); return; }
  if (document.querySelector("dialog.cele[open]")) { celeQueue.push({ items: changes(p, gameOf(p), before, after), p }); return; }
  sound("win");
  let D = null;
  try { D = await import("./doitnow.js"); } catch { /* fine: no dots */ }
  const ws = D ? D.weekAndSticker(p) : null;
  const items = changes(p, gameOf(p), before, after);
  const moving = motionOK();
  const n = h("b.mc-xp-n", moving ? "0" : String(xp || 0));
  const md = MOODS.find((m) => m[0] === mood);
  const tiles = [
    xp ? h("div.mc-tile.t-xp", { "aria-label": `Plus ${xp} XP`, style: "--i:0" }, h("span.mc-tile-h", "XP"), h("span.mc-tile-b", h("span.mc-ti", { "aria-hidden": "true" }, "⭐"), h("span", "+", n))) : null,
    minutes ? h("div.mc-tile.t-time", { "aria-label": `${minutes} minute${minutes === 1 ? "" : "s"}`, style: "--i:1" }, h("span.mc-tile-h", "Time"), h("span.mc-tile-b", h("span.mc-ti", { "aria-hidden": "true" }, "⏱️"), h("span", `${minutes} min`))) : null,
    md ? h("div.mc-tile.t-mood", { "aria-label": `Felt ${md[2]}`, style: "--i:2" }, h("span.mc-tile-h", "Felt"), h("span.mc-tile-b", h("span.mc-ti", { "aria-hidden": "true" }, md[1]), h("span", md[2]))) : null,
  ].filter(Boolean);
  let progLine = "";
  const pr = skillId && !p.sample ? gameOf(p).progress[skillId] : null;
  if (pr && pr.next) {
    const sk0 = (S.content.SKILLS || []).find((s) => s.id === skillId);
    const nm = sk0 ? skillName(sk0) : "";
    const span = pr.need - G.LEVEL_REQ[pr.level];
    progLine = pr.ready ? `${nm}: ready for the Level ${pr.next} check` : pr.needDay ? `${nm}: one more day for Level ${pr.next}` : `${nm}: ${Math.max(0, span - pr.toGo)} of ${span} to Level ${pr.next}`;
  }
  const { dlg } = sheet("Mission complete!", (body, close) => {
    put(body,
      heroNova(112, p,
        name ? h("p.mc-name", name) : null,
        line || title ? h("div.mc-say", h("p", line || title)) : null),
      tiles.length ? h("div.mc-tiles", { "data-k": "mc-tiles" }, tiles) : null,
      progLine ? h("p.mc-prog", { "data-k": "mc-prog" }, progLine) : null,
      bonus ? h("p.mc-bonus", `+${bonus} bonus XP (quest or level) 🎯`) : null,
      xp && !p.sample ? xpProgress(p, before) : null,
      items.length ? h("section.mc-wins", { "aria-label": "New wins", "data-k": "mc-wins" }, achievementList(items)) : null,
      ws ? h("div.mc-week", { "aria-label": `This week: ${ws.count} of 3 days` },
        h("span.wk-dots", { "aria-hidden": "true" }, ws.week.map((d) => h(`span.wk-dot${d.on ? ".on" : ""}${d.today ? ".today.pop" : ""}`, d.on ? "✓" : ""))),
        h("span.small", ws.count >= 3 ? "Week won 🏆" : `Week: ${ws.count} of 3 days`)) : null,
      firstToday && ws && ws.sticker ? h("div.mc-sticker", h("span.st-e", { "aria-hidden": "true" }, ws.sticker.e), h("span", h("b", `New sticker ${ws.sticker.n}: `), ws.sticker.t)) : null,
      h("div.mc-btns",
        h("button.btn.btn-gold.wide", { type: "button", "data-k": "mc-continue", onclick: close }, "Continue"),
        h("div.mc-second",
          more ? h("button.btn.btn-line.wide", { type: "button", "data-k": "mc-more", onclick: () => { close(); more(); } }, "4 more minutes") : null,
          shareWinBtn(p, win || (items.find((i) => i.share) || {}).share, "mc-share"))));
  }, { onClose: flushCele });
  dlg.classList.add("cele", "mission");
  buzz([20, 40, 20]);
  confetti();
  if (moving && xp) {
    const t0 = performance.now();
    (function tick(t) { const k = Math.min(1, (t - t0) / 700); n.textContent = String(Math.round(xp * (1 - Math.pow(1 - k, 3)))); if (k < 1) requestAnimationFrame(tick); })(t0);
  }
  const btn = dlg.querySelector('[data-k="mc-continue"]');
  if (btn) btn.focus();
}

/** The partner's level bar, filling from where it was to where it is now ("30 XP to level 2"). */
export function xpProgress(p, before = null) {
  const a = gameOf(p), lv = a.level;
  const gained = before ? Math.max(0, a.xp - before.xp) : 0;
  const up = before && lv.level > before.level;
  const pct = (v) => (lv.max ? 100 : Math.max(0, Math.min(100, (v / lv.need) * 100)));
  const from = up ? 0 : Math.max(0, lv.into - gained);
  const fill = h("span", { style: { width: `${pct(motionOK() ? from : lv.into)}%` } });
  const el = h("div.xpp", { "data-k": "xp-progress" },
    h("div.xpp-top", h("b", up ? `Level ${lv.level}! 🎉` : `Level ${lv.level}`), h("span", lv.max ? "Top level" : `${lv.need - lv.into} XP to level ${lv.level + 1}`)),
    h("div.gbar.gold.xpp-bar", { role: "progressbar", "aria-label": `Level ${lv.level} progress`, "aria-valuemin": "0", "aria-valuemax": String(lv.need || 1), "aria-valuenow": String(lv.into) }, fill));
  if (motionOK()) setTimeout(() => { fill.style.width = `${pct(lv.into)}%`; }, 450);
  return el;
}

/** Run an action that may level something up, then celebrate the difference. */
export async function withRewards(p, fn, lead = null) {
  const before = snap(p);
  const out = await fn();
  const after = snap(p);
  const celebrated = celebrateDiff(p, before, after, lead);
  return { out, before, after, celebrated };
}

// One-tap logs (walks, care tasks, general practice) and "Log" forms get "+N XP" and celebrations through forms.js.
setLogHooks({
  before: () => snap(pet()),
  after: (ev, before) => {
    const p = S.pets.find((x) => x.id === ev.petId) || pet();
    if (!before || !p) return "";
    const after = snap(p);
    celebrateDiff(p, before, after);
    return xpText(before, after, ev);
  },
});

/** A short confetti burst (canvas, removed after ~1.3 s). Never with reduced motion. */
export function confetti() {
  if (!motionOK()) return;
  const c = h("canvas.confetti", { "aria-hidden": "true" });
  c.width = innerWidth; c.height = innerHeight;
  // Inside the open celebration (a modal sits above the page), so the burst is not hidden under its backdrop.
  (document.querySelector("dialog.cele[open]") || document.body).append(c);
  const g = c.getContext("2d");
  if (!g) { c.remove(); return; }
  const cols = ["#F2B544", "#1F4E6E", "#C27A3A", "#E0566E", "#8EC1E0"];
  const bits = Array.from({ length: 60 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 11, vy: -Math.random() * 11 - 3, s: 5 + Math.random() * 5, a: Math.random() * 6, c: cols[(Math.random() * cols.length) | 0] }));
  let t = 0;
  (function frame() {
    g.clearRect(0, 0, c.width, c.height);
    for (const b of bits) { b.vy += 0.42; b.x += b.vx; b.y += b.vy; b.a += 0.2; g.save(); g.translate(b.x, b.y); g.rotate(b.a); g.fillStyle = b.c; g.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); g.restore(); }
    if (++t < 80) requestAnimationFrame(frame); else c.remove();
  })();
}

// ---------- widgets ----------
/** A thin progress bar (decorative: the numbers are always in the text next to it). */
export function bar(value, max, cls = "") {
  const pct = max > 0 ? Math.max(0, Math.min(100, (value / max) * 100)) : 100;
  return h(`div.gbar${cls ? `.${cls}` : ""}`, { "aria-hidden": "true" }, h("span", { style: { width: `${pct}%` } }));
}
/** A small progress ring with "2/3" inside. */
export function ring(progress, target, done) {
  const NS = "http://www.w3.org/2000/svg";
  const s = document.createElementNS(NS, "svg");
  s.setAttribute("viewBox", "0 0 44 44"); s.setAttribute("aria-hidden", "true"); s.setAttribute("class", `ring${done ? " done" : ""}`);
  const C = 2 * Math.PI * 18, f = target ? Math.min(1, progress / target) : 0;
  s.innerHTML = `<circle class="ring-track" cx="22" cy="22" r="18"/><circle class="ring-fill" cx="22" cy="22" r="18" stroke-dasharray="${(C * f).toFixed(2)} ${C.toFixed(2)}" transform="rotate(-90 22 22)"/>` +
    `<text x="22" y="26.5" text-anchor="middle" class="ring-text">${done ? "✓" : `${progress}/${target}`}</text>`;
  return s;
}
/** Five pips for a skill level (0 to 5). */
export function pips(level) {
  return h("span.pips", { "aria-hidden": "true" }, [1, 2, 3, 4, 5].map((i) => h(`span${i <= level ? ".on" : ""}`)));
}
export function badgeChip(b, { showName = true } = {}) {
  return h(`span.badge-chip${b.earned ? ".earned" : ""}`,
    h("span.badge-disc", { "aria-hidden": "true" }, b.earned ? b.emoji : "🔒"),
    showName ? h("span.badge-name", b.name) : null);
}
/** What level L means for this skill: its own ladder (time, steps) if it has one, else home → garden → street → park. */
export function placeFor(skillId, L) {
  const sk = (S.content.SKILLS || []).find((s) => s.id === skillId);
  return (sk && sk.ladder && sk.ladder[L]) || G.LEVEL_PLACE[L];
}
export function levelText(pr) {
  if (!pr) return "";
  if (pr.level >= 5) return `Level 5: works ${placeFor(pr.skillId, 5).where}. Top marks.`;
  if (pr.ready) return `Ready for level ${pr.next}: do the self-check`;
  if (pr.needDay) return `Level ${pr.next}: practise on one more day, then do the self-check`;
  return `Level ${pr.next}: ${pr.toGo} more session${pr.toGo === 1 ? "" : "s"}, then works ${placeFor(pr.skillId, pr.next).where}`;
}

// ---------- simple steps ("so a child can follow") ----------

/** The quest as a tap-to-open card: what you need, simple numbered steps, and what counts as a win. */
export function howTo(skillId, title, { open = false, k = "howto" } = {}) {
  const e = EASY[skillId];
  if (!e) return h("p.quest-text", title);
  return h("details.howto", { open, "data-k": k },
    h("summary", h("span.howto-title", title), h("span.howto-hint", "How? Tap for simple steps")),
    h("div.howto-body",
      e.need ? h("p.howto-need", h("b", "You need: "), e.need) : null,
      h("ol.howto-steps", e.steps.map((s, i) => {
        const ph = (STEP_PHOTOS[skillId] || {})[i + 1];
        const sp = !ph && (SCENES[skillId] || [])[i];
        return h("li", s, ph ? h("figure.step-photo", h("img", { src: ph.src, alt: ph.alt, loading: "lazy", width: "460", height: "345" })) : sp ? h("figure.step-pic", scene(sp)) : null);
      })),
      e.win ? h("p.howto-win", "✅ ", e.win) : null,
      h("p.small.muted", "Simple enough for kids to help, with a grown-up. Treats, toys and praise only.")));
}

// ---------- training ----------
const SVGNS = "http://www.w3.org/2000/svg";
function svgEl(tag, attrs = {}, ...kids) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
  el.append(...kids);
  return el;
}
const MOODS = [[1, "😕", "Tricky"], [2, "🙂", "OK"], [3, "🤩", "Great"]];
const MOOD_LINE = { 1: "Tricky is normal. Make it easier next time.", 2: "Solid work. I supervised.", 3: "Great session. End there. Biscuit." };

/** Save one training session (skill optional), then "+10 XP" and any celebration. */
export async function logSession(p, sk, { minutes, mood, more, mission } = {}) {
  const ev = { id: uid(), petId: p.id, type: "training", at: Date.now(), skillId: sk ? sk.id : undefined, minutes, mood };
  for (const k of Object.keys(ev)) if (ev[k] === undefined) delete ev[k];
  if (p.sample) ev.sample = true;
  const before = snap(p);
  const today = isoDate();
  const firstToday = !S.events.some((e) => e.petId === p.id && G.TOGETHER.includes(e.type) && isoDate(new Date(e.at)) === today) && !S.adventures.some((x) => x.petId === p.id && (x.date || isoDate(new Date(x.at))) === today) && !S.daily.some((d) => d.id === today && d.dogDone);
  try { await save("events", ev, { quiet: true }); } catch (e) { toast(saveError(e)); return null; }
  const after = snap(p);
  refresh();
  buzz(10);
  const counted = G.sessionCounts(S.events.filter((e) => e.petId === p.id), ev);
  const name = sk ? skillName(sk) : "General practice";
  const msg = counted
    ? more ? `That counts! ${name}.${xpText(before, after, ev)} Want 4 more minutes?` : `Session logged: ${name}.${xpText(before, after, ev)} ${MOOD_LINE[mood] || "I supervised."}`
    : S.events.filter((e) => e.petId === p.id && e.type === "training" && (e.skillId || "general") === (ev.skillId || "general") && G.dayKey(e.at) === G.dayKey(ev.at)).length > G.CAPS.sessions
      ? `Logged: ${name}. Only ${G.CAPS.sessions} sessions per skill count each day, so this one's just for fun. Give that skill a rest.`
      : `Logged: ${name}. Only ${G.CAPS.sessionsPerDay} sessions a day count, so this one's just for fun. Rest is training too.`;
  if (mission && counted) {
    missionComplete(p, before, after, { title: `${name} · ${minutes || 1} min · ${MOOD_LINE[mood] || "I supervised."}`, skillId: sk && sk.id, name, line: MOOD_LINE[mood] || "I supervised.", minutes: minutes || 1, mood, xp: Math.min(G.XP.session, Math.max(0, after.trainerXp - before.trainerXp)) || G.XP.session, bonus: Math.max(0, after.trainerXp - before.trainerXp - G.XP.session), firstToday, more,
      win: { kind: "session", title: name, sub: `${minutes || 1} min together`, emoji: "🎯" } });
    return ev;
  }
  const acts = [["Undo", () => remove("events", ev.id).then(() => toast("Undone."))]];
  if (more && counted) acts.unshift(["Keep going", more]);
  toast(msg, acts, more ? { ms: 9000 } : undefined);
  celebrateDiff(p, before, after);
  return ev;
}

const fmtClock = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

/** The session timer: counts down the skill's minutes, then "How did it go? 😕 🙂 🤩". Closing it logs nothing. */
/** The session timer. opts.seconds = 60 gives the 1-minute win (spec v3): first step shown, ends by itself. */
export function startSession(p, sk, { seconds } = {}) {
  // Know your pet: never longer than the plan's session length (the timer, Train card and skill page agree).
  try { const t = p && p.traits ? KNOW.traitTips(p) : null; if (t && sk && sk.minutes > t.minutes) sk = { ...sk, minutes: Math.max(1, t.minutes) }; } catch { /* plan is optional */ }
  const one = !!seconds;
  const total = one ? seconds * 1000 : Math.max(1, sk.minutes || 5) * 60000;
  const a = gameOf(p);
  const pr = a.progress[sk.id];
  // The next level's own place or step (a skill's ladder, e.g. "on a soft rug"), with a long line for recall outdoors.
  const nextL = pr ? Math.min(5, pr.level + 1) : 1;
  let place = (placeFor(sk.id, nextL) || {}).where || "at home";
  if (sk.id === "recall" && nextL >= 3) place += ", on a long line or in a safely enclosed space";
  // A challenge rolled on the skill page (Challenge mode) replaces the generic line, with its safety notes.
  const ch = UI.challenge && UI.challenge.skillId === sk.id && Date.now() - UI.challenge.at < 600000 ? UI.challenge : null;
  UI.challenge = null;
  let t0 = Date.now(), pausedAt = 0, pausedFor = 0, timer = 0, lastMin = -1, over = false;
  const elapsed = () => (pausedAt || Date.now()) - t0 - pausedFor;
  sheet(S.settings.skipTimer ? `Log ${skillName(sk)}` : one ? `${skillName(sk)} · 1 min` : `${skillName(sk)} · ${sk.minutes || 5} min`, (body, close) => {
    // A ring that fills as the time runs. No dead buttons: "Done" only appears once it does something (after 1 minute);
    // the 1-minute win simply ends by itself and asks how it went.
    const R = 54, C = 2 * Math.PI * R;
    const clock = h("p.timer-clock", { role: "timer", "aria-label": "Time left" }, fmtClock(total));
    const arc = svgEl("circle", { class: "ring-fill", cx: "60", cy: "60", r: String(R), "stroke-dasharray": String(C), "stroke-dashoffset": String(C) });
    const ring = h("div.timer-ring", svgEl("svg", { viewBox: "0 0 120 120", "aria-hidden": "true" }, svgEl("circle", { class: "ring-track", cx: "60", cy: "60", r: String(R) }), arc), clock);
    const first = sk.steps && sk.steps.length ? sk.steps[0] : "";
    const status = h("p.timer-status", { "aria-live": "polite", "data-k": "timer-status" }, ch ? `🎯 Challenge: ${ch.text}${ch.notes.length ? ` ⚠️ ${ch.notes.join(" ")}` : ""}` : one ? `Just one minute, ${place}.${first ? ` Try: ${first}` : ""}` : `Practise ${place}. Short and happy. End on a win.`);
    const say = h("div.timer-say", h("img.disc.timer-nova", { src: NOVA, alt: "", width: "44", height: "44" }), h("div.nova-say-bubble", status));
    // Nova cheers once at 30 seconds in and again for the last 10 seconds (time only moves while it is running).
    let c30 = false, c10 = false;
    const cheer = (text, strong) => {
      status.textContent = text;
      say.classList.remove("cheer"); void say.offsetWidth; say.classList.add("cheer");
      buzz(strong ? [30, 50, 30] : 15);
    };
    const pauseBtn = h("button.btn.btn-line.timer-pause", { type: "button", "data-k": "timer-pause", onclick: () => {
      if (pausedAt) { pausedFor += Date.now() - pausedAt; pausedAt = 0; pauseBtn.textContent = "Pause"; status.textContent = "Back to it."; ring.classList.remove("paused"); }
      else { pausedAt = Date.now(); pauseBtn.textContent = "Resume"; status.textContent = "Paused. Take your time."; ring.classList.add("paused"); }
    } }, "Pause");
    // v11.2 "log it after": trained already? Pick how long it was, then how it went. Same caps, same XP as the timer.
    let afterMins = 0;
    const minChips = h("div.pick-row.after-mins", { role: "group", "aria-label": "How long was it?", hidden: true },
      [1, 3, 5, 10, 15].map((m) => h("button.chip.pick", { type: "button", "data-k": `after-${m}`, "aria-pressed": "false", onclick: () => {
        afterMins = m; minChips.querySelectorAll(".pick").forEach((b) => b.setAttribute("aria-pressed", String(b === minChips.querySelector(`[data-k=after-${m}]`)))); buzz(8);
      } }, `${m} min`)));
    const moodBox = h("fieldset.fs.mood-box", { hidden: true },
      h("legend", "How did it go?"),
      minChips,
      h("div.mood-row", MOODS.map(([v, e, label]) => h("button.mood-btn", { type: "button", "data-k": `mood-${v}`, onclick: () => {
        const mins = afterMins || Math.max(1, Math.round(elapsed() / 60000));
        close();
        logSession(p, sk, { minutes: Math.min(mins, 180), mood: v, more: one ? () => startSession(p, sk) : undefined, mission: true });
      } }, h("span.mood-em", { "aria-hidden": "true" }, e), h("span", label)))));
    const finish = () => {
      clearInterval(timer);
      if (!pausedAt) pausedAt = Date.now();
      runRow.hidden = true;
      ring.classList.remove("hurry");
      ring.classList.add("done");
      moodBox.hidden = false;
      moodBox.querySelector("button").focus();
    };
    // Done shows up after a minute, so a session is a real one.
    const doneBtn = h("button.btn.btn-blue", { type: "button", "data-k": "timer-done", hidden: true, onclick: finish }, "Done");
    const runRow = h("div.row-btns.timer-btns", pauseBtn, doneBtn,
      h("button.linkish.timer-after", { type: "button", "data-k": "timer-already", onclick: () => logAfter() }, "✓ Done already · log it"));
    const logAfter = () => {
      clearInterval(timer); over = true;
      afterMins = one ? 1 : Math.max(1, sk.minutes || 5);
      minChips.hidden = false;
      minChips.querySelectorAll(".pick").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === `after-${afterMins}`)));
      status.textContent = "Nice. How long was it, and how did it go?";
      runRow.hidden = true; ring.hidden = true;
      moodBox.hidden = false;
      moodBox.querySelector(".mood-btn").focus();
    };
    const tick = () => {
      const left = total - elapsed();
      clock.textContent = fmtClock(left);
      arc.setAttribute("stroke-dashoffset", String(C * (1 - Math.min(1, elapsed() / total))));
      if (!one && doneBtn.hidden && elapsed() >= 60000) { doneBtn.hidden = false; status.textContent = "1 minute in: that counts. Stop whenever you like."; }
      const min = Math.ceil(left / 60000);
      if (!over && !pausedAt) {
        if (!c30 && elapsed() >= 30000 && left > 12000) { c30 = true; cheer(one ? "Halfway there! Keep it short and happy." : "30 seconds in. Lovely. Keep it happy."); }
        if (!c10 && left > 0 && left <= 10000) { c10 = true; ring.classList.add("hurry"); cheer("Last 10 seconds!", true); }
      }
      if (!over && left <= 0) {
        over = true; buzz(200);
        status.textContent = one ? "Time! That's your minute. 🎉" : "Time! End on a win, then tell me how it went.";
        finish();
      } else if (!pausedAt && min !== lastMin && left > 0 && lastMin !== -1 && min >= 1 && (one || elapsed() > 61000)) {
        status.textContent = `${min} minute${min === 1 ? "" : "s"} left.`;
      }
      lastMin = min;
    };
    put(body,
      h(`div.timer.stage.ui-sky.tod-${todNow()}`, skyLayer(), ring, say),
      runRow,
      moodBox,
      EASY[sk.id] ? h("details.more-box", { open: one }, h("summary", "Simple steps"), h("ol.steps-list.timer-steps", EASY[sk.id].steps.map((s) => h("li", s))))
        : sk.steps && sk.steps.length ? h("details.more-box", h("summary", "Steps"), h("ol.steps-list.timer-steps", sk.steps.map((s) => h("li", s)))) : null,
      h("p.small.muted", "Treats, toys, praise."));
    if (S.settings.skipTimer) logAfter(); // More → "Skip the timer": straight to logging
    else { timer = setInterval(tick, 250); tick(); }
  }, { onClose: () => clearInterval(timer) });
}

/** The honest self-check before a level-up: "Did it work 4 out of 5 times …?" Yes / Not yet. */
export function selfCheck(p, sk, level) {
  const where = placeFor(sk.id, level).where;
  sheet(`Level ${level} check: ${skillName(sk)}`, (body, close) => {
    put(body,
      h("p.check-q", `Honest answer, no judgement: did ${skillName(sk).toLowerCase()} work for ${p.name} about 4 out of 5 times ${where}?`),
      ["recall", "loose-lead"].includes(sk.id) && level >= 3 ? h("p.note-line", em("🦮"), " Keep the lead or a long line on unless the area is fully secure.") : null,
      h("p.small.muted", "It's your own progress, so the only person a fib would cheat is you. And me. I'd know."),
      h("div.row-btns",
        h("button.btn.btn-line", { type: "button", "data-k": "check-no", onclick: () => { close(); toast("Fair. Keep going: short sessions, easy wins. Ask me again any time."); } }, "Not yet"),
        h("button.btn.btn-blue", { type: "button", "data-k": "check-yes", onclick: async () => {
          close();
          const row = { id: `${p.id}:${sk.id}:${level}`, petId: p.id, skillId: sk.id, level, at: Date.now() };
          if (p.sample) row.sample = true;
          try { await withRewards(p, () => save("skillChecks", row)); } catch (e) { toast(saveError(e)); }
        } }, "Yes, it works")));
  });
}

/** Home's "Training (choose a skill)": pick a skill to start the timer, or log one you already did. */
export function trainingPicker(p) {
  const skills = skillsFor(p);
  const a = gameOf(p);
  sheet("Train: pick a skill", (body, close) => {
    const q = a.daily;
    const order = q ? [...skills].sort((x, y) => (y.id === q.skillId) - (x.id === q.skillId)) : skills;
    put(body,
      skills.length ? h("ul.pick-list", order.map((s) => {
        const pr = a.progress[s.id];
        return h("li", h("button.pick-row", { type: "button", onclick: () => { close(); setTimeout(() => startSession(p, s), 0); } },
          h("span.pick-title", skillName(s), q && q.skillId === s.id ? h("span.pill.quest-pill", "Today's quest") : null),
          h("span.pick-meta", `Level ${pr ? pr.level : 0} · ${s.minutes} min`),
          h("span.pick-go", { "aria-hidden": "true" }, "▶")));
      })) : h("p", "Skill levels are dog-first for now. You can still log practice."),
      h("button.btn.btn-line.wide", { type: "button", onclick: () => { close(); setTimeout(() => eventSheet("training"), 0); } }, "Log a session I already did"));
  });
}

export function todayKey() { return isoDate(); }
