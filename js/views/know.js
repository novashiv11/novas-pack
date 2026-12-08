
// "Know your pet": a short, kind check of what your pet loves and how they feel about things. One question per screen,
// like the level check. It saves ids only (pet.traits) and ends with honest, practical guidance: rewards, session
// length, three skills to start with and a gentle tip for anything they find hard. No XP for answers, no diagnosis,
// no labels: it only describes today, and a vet or a qualified reward-based trainer can help with worries.

import { pet, save, S, setSetting } from "../state.js";
import { weekBounds } from "../game.js";
import { gameOf } from "./gameui.js";
import { h, put, motionOK, buzz } from "../util.js";
import { subBar, NOVA } from "./parts.js";
import { skillsFor } from "../logic.js";
import { skillName } from "./gameui.js";
import { saveError } from "../forms.js";
import { skillEmoji } from "./training.js";

const LOVES = [
  ["food", "🍖", "Food"], ["toys", "🧸", "Toys"], ["tug", "🪢", "Tug"], ["ball", "🎾", "Ball"],
  ["sniffing", "👃", "Sniffing"], ["praise", "🗣️", "Praise"], ["cuddles", "🤗", "Cuddles"], ["running", "🏃", "Running"],
];
const LOVES_BY = {
  dog: ["food", "toys", "tug", "ball", "sniffing", "praise", "cuddles", "running"],
  cat: ["food", "toys", "sniffing", "praise", "cuddles", "running"],
  rabbit: ["food", "toys", "sniffing", "cuddles", "running"],
};
const LOVES_DEFAULT = ["food", "toys", "sniffing", "praise", "cuddles", "running"];
const LOVE_LABEL = { running: "Running and zooming" };

const ENERGY = [["couch", "🛋️", "Couch lover"], ["steady", "🚶", "Steady"], ["zoomies", "⚡", "Zoomies"]];
const FOCUS = [["distracted", "🦋", "Easily distracted"], ["ok", "🙂", "OK"], ["laser", "🎯", "Laser focus"]];
const FEEL4 = [["worried", "😟", "Worried"], ["unsure", "🤔", "Unsure"], ["fine", "🙂", "Fine"], ["loves", "😍", "Loves them"]];
const FEEL3 = [["worried", "😟", "Worried"], ["unsure", "🤔", "Unsure"], ["fine", "🙂", "Fine"]];

const mk = (arr) => arr.map(([id, e, label]) => ({ id, e, label: LOVE_LABEL[id] || label }));

/** The questions for this pet, in order. "age" isn't asked: it comes from the birthday. */
function stepsFor(p) {
  const sp = p.species;
  const n = p.name;
  const loves = (LOVES_BY[sp] || LOVES_DEFAULT).map((id) => LOVES.find((x) => x[0] === id));
  const out = [
    { key: "loves", multi: true, e: "💛", q: `What does ${n} love most?`, hint: "Choose up to 3.", opts: mk(loves) },
    { key: "energy", e: "⚡", q: `How much energy does ${n} have?`, opts: mk(ENERGY) },
  ];
  if (sp === "dog") out.push({ key: "focus", e: "🎯", q: `How is ${n}'s focus when you ask for something?`, opts: mk(FOCUS) });
  if (sp === "dog") out.push({ key: "dogs", e: "🐕", q: `How is ${n} with other dogs?`, opts: mk(FEEL4) });
  out.push({ key: "people", e: "🧑", q: `How is ${n} with new people?`, opts: mk(FEEL4) });
  out.push({ key: "noises", e: "🔊", q: `How is ${n} with noises and new places?`, opts: mk(FEEL3) });
  return out;
}

/** Age stage from the birthday, or undefined when there isn't one. */
export function ageStage(p) {
  const t = p && p.birthday ? Date.parse(p.birthday) : NaN;
  if (!Number.isFinite(t)) return undefined;
  const months = (Date.now() - t) / (30.44 * 864e5);
  if (months < 0) return undefined;
  const young = p.species === "rabbit" ? 6 : 12;
  const senior = p.species === "rabbit" ? 72 : p.species === "cat" || p.species === "dog" ? 96 : 120;
  return months < young ? "young" : months >= senior ? "senior" : "adult";
}

const has = (v, ...ids) => ids.includes(v);

/** Guidance from saved traits: { rewards, minutes, startSkills: [ids], tips: [] }, or null when nothing is saved yet. */
export function traitTips(p) {
  const t = p && p.traits;
  if (!t || typeof t !== "object") return null;
  const sp = p.species;
  const loves = Array.isArray(t.loves) ? t.loves : [];
  const word = sp === "dog" || sp === "cat" || sp === "rabbit" ? sp : "pet";

  // Rewards
  const food = loves.includes("food");
  const play = loves.some((x) => ["toys", "tug", "ball", "running"].includes(x));
  const soft = loves.some((x) => ["praise", "cuddles"].includes(x));
  let rewards;
  if (food && play) rewards = "Use food for new skills and toys as a jackpot.";
  else if (food) rewards = "Use tiny treats for everything, and a big handful for a special win.";
  else if (play) rewards = "Use a quick game with their favourite toy as the reward, and keep it short so they want more.";
  else if (loves.includes("sniffing")) rewards = "Use a sniff break as the reward: say your release word, then let them sniff.";
  else if (soft) rewards = "Use calm praise and a cuddle, if they like it. Add a tiny treat for hard moments.";
  else rewards = "Try a few tiny treats and see what makes their face light up; that's your reward.";
  if (loves.includes("sniffing") && (food || play)) rewards += " A sniff break is a great extra reward.";
  if (soft && (food || play) && sp !== "rabbit") rewards += " Calm praise helps too.";

  // Session length: 1, 3 or 5 minutes
  let minutes = 3;
  if (sp === "dog") {
    if (t.focus === "distracted") minutes = 1;
    else if (t.focus === "laser" && t.energy !== "zoomies") minutes = 5;
    if (t.energy === "zoomies" && minutes === 5) minutes = 3;
  } else if (t.noises === "worried") minutes = 1;

  // Skills to start with (only ones this species has), in order of what helps most
  const want = [];
  if (sp === "dog") {
    if (has(t.dogs, "worried", "unsure")) want.push("look-at-that", "polite-passing");
    if (has(t.people, "worried", "unsure")) want.push("look-at-that", "handling");
    if (has(t.noises, "worried", "unsure")) want.push("settle", "handling");
    if (t.energy === "zoomies") want.push("settle", "place");
    if (t.focus === "distracted") want.push("check-in");
    if (t.energy === "couch") want.push("find-it", "sit");
    want.push("check-in", "sit", "recall");
  } else if (sp === "cat") {
    if (has(t.noises, "worried", "unsure")) want.push("cat-carrier");
    if (has(t.people, "worried", "unsure")) want.push("cat-target");
    want.push("cat-target", "cat-come", "cat-sit", "cat-carrier");
  } else if (sp === "rabbit") {
    if (has(t.noises, "worried", "unsure")) want.push("rabbit-carrier");
    want.push("rabbit-come", "rabbit-target", "rabbit-carrier");
  }
  const have = new Set(skillsFor(p).map((s) => s.id));
  const startSkills = [...new Set(want)].filter((id) => have.has(id)).slice(0, 3);

  // One kind tip for each "worried" answer
  const tips = [];
  if (t.dogs === "worried") tips.push(`Give other dogs lots of space and reward every calm look. ${p.name} doesn't have to meet every dog, and turning away is always fine.`);
  if (t.people === "worried") tips.push(`Let ${p.name} choose: ask visitors to ignore them and drop treats nearby. Never push a greeting.`);
  if (t.noises === "worried") tips.push(`Play new sounds very quietly while ${p.name} eats something yummy, and give them a safe place to retreat to. Go at their pace.`);
  if (tips.length) tips.push(`A qualified reward-based trainer can help, and if a worry is new or sudden, check with your vet first.`);

  const age = t.age || ageStage(p);
  if (age === "young") tips.push(`Young ${word}s tire fast: keep sessions short and end on a win. Ask your vet when it's safe to meet other animals and places.`);
  if (age === "senior") tips.push(`For an older ${word}, keep sessions gentle and short, and ask your vet if anything seems sore or slow.`);

  return { rewards, minutes, startSkills, tips };
}

const SKILL_E = { "look-at-that": "👀", "polite-passing": "🐕", settle: "🛏️", place: "🛏️", "check-in": "👋", handling: "🖐️" };

export function knowPet(main) {
  const p = pet();
  if (!p || p.sample) {
    put(main, subBar("Know your pet", "#/home", "Back to Home"), h("p.empty", p && p.sample ? "The sample pet is just for looking around. Add your own pet to do this." : "Add your pet first, then come back here."));
    return;
  }
  const steps = stepsFor(p);
  const cur = p.traits || {};
  const ans = {};
  steps.forEach((s) => { if (cur[s.key] !== undefined) ans[s.key] = Array.isArray(cur[s.key]) ? [...cur[s.key]] : cur[s.key]; });
  let i = 0, locked = false;
  const stage = h("div.lp-stage.lc2");
  const fill = h("span");
  const bar = h("div.lc2-bar", { role: "progressbar", "aria-label": "Know your pet progress", "aria-valuemin": "0", "aria-valuemax": String(steps.length) }, fill);
  const close = h("a.lp-x", { href: "#/home", "data-k": "kn-close" }, h("span.vh", "Close"), xIcon());
  put(main, h("div.lp.lc-flow", h("header.lp-top", close, bar), stage));

  const next = () => { i++; show(); };

  const show = () => {
    locked = false;
    bar.setAttribute("aria-valuenow", String(i));
    fill.style.width = `${(i / steps.length) * 100}%`;
    if (i >= steps.length) return finish();
    const s = steps[i];
    const sel = s.multi ? (ans[s.key] || []).slice() : null;
    const back = i > 0 ? h("button.linkish", { type: "button", "data-k": "kn-back", onclick: () => { if (!locked) { i--; show(); } } }, "← Back") : h("span");
    let card;
    if (s.multi) {
      const btns = s.opts.map((o) => {
        const b = h(`button.lc2-opt${sel.includes(o.id) ? ".on" : ""}`, { type: "button", "data-k": `kn-${s.key}-${o.id}`, "aria-pressed": String(sel.includes(o.id)), onclick: () => {
          const at = sel.indexOf(o.id);
          if (at >= 0) sel.splice(at, 1);
          else if (sel.length < 3) sel.push(o.id);
          else { hint.textContent = "That's 3. Tap one to swap it."; return; }
          buzz(8);
          hint.textContent = s.hint;
          btns.forEach((x, n) => { const on = sel.includes(s.opts[n].id); x.classList.toggle("on", on); x.setAttribute("aria-pressed", String(on)); });
        } }, h("span.lc2-lv", { "aria-hidden": "true" }, o.e), h("span", o.label));
        return b;
      });
      const hint = h("p.small.muted.kn-hint", { "aria-live": "polite" }, s.hint);
      card = h(`section.lc2-card${motionOK() ? ".in" : ""}`, { "aria-labelledby": "lc2-q" },
        h("div.lc2-emoji", { "aria-hidden": "true" }, s.e),
        h("p.lc2-skill", `${i + 1} of ${steps.length}`),
        h("h1.lc2-q", { id: "lc2-q", tabindex: "-1" }, s.q),
        hint,
        h("div.lc2-opts", btns),
        h("button.btn.btn-blue.wide.kn-next", { type: "button", "data-k": "kn-next", onclick: () => { ans[s.key] = sel.slice(); next(); } }, sel.length ? "Next" : "Next (skip)"),
        h("div.lc2-foot", back, h("span")));
      btns.forEach((b) => b.addEventListener("click", () => { card.querySelector(".kn-next").textContent = sel.length ? "Next" : "Next (skip)"; }));
    } else {
      card = h(`section.lc2-card${motionOK() ? ".in" : ""}`, { "aria-labelledby": "lc2-q" },
        h("div.lc2-emoji", { "aria-hidden": "true" }, s.e),
        h("p.lc2-skill", `${i + 1} of ${steps.length}`),
        h("h1.lc2-q", { id: "lc2-q", tabindex: "-1" }, s.q),
        h("div.lc2-opts", s.opts.map((o) => h(`button.lc2-opt${ans[s.key] === o.id ? ".on" : ""}`, { type: "button", "data-k": `kn-${s.key}-${o.id}`, onclick: (e) => {
          if (locked) return;
          locked = true;
          ans[s.key] = o.id;
          buzz(10);
          e.currentTarget.classList.add("on");
          setTimeout(next, motionOK() ? 250 : 0);
        } }, h("span.lc2-lv", { "aria-hidden": "true" }, o.e), h("span", o.label)))),
        h("div.lc2-foot", back, h("button.linkish", { type: "button", "data-k": "kn-skip", onclick: () => { if (locked) return; delete ans[s.key]; next(); } }, "Not sure")));
    }
    stage.replaceChildren(card);
    card.querySelector("h1").focus({ preventScroll: true });
  };

  const finish = async () => {
    const traits = {};
    for (const [k, v] of Object.entries(ans)) if (Array.isArray(v) ? v.length : v) traits[k] = v;
    const age = ageStage(p);
    if (age) traits.age = age;
    const row = { ...p, traits, traitsAt: Date.now() };
    try { await save("pets", row, { quiet: true }); } catch (ex) { stage.replaceChildren(h("p.form-error", saveError(ex))); return; }
    const g = traitTips(row);
    // The plan becomes real: the first start skill not yet at level 3 is this week's skill, unless one was already picked.
    let focusNote = null;
    try {
      const wk = weekBounds(Date.now())[0], cur = (S.settings.focus || {})[row.id];
      const prog = gameOf(row).progress || {};
      const pick = g.startSkills.find((id) => ((prog[id] || {}).level || 0) < 3);
      if (pick && !(cur && cur.week === wk)) {
        await setSetting("focus", { ...(S.settings.focus || {}), [row.id]: { skillId: pick, week: wk } });
        focusNote = pick;
      }
    } catch { /* the plan still shows */ }
    close.querySelector(".vh").textContent = "Back to Home";
    const byId = Object.fromEntries(skillsFor(row).map((s) => [s.id, s]));
    stage.replaceChildren(h(`section.lc2-card.lc2-done.kn-res${motionOK() ? ".in" : ""}`, { "aria-labelledby": "kn-h" },
      h("img.lp-nova", { src: NOVA, alt: "", width: "96", height: "96" }),
      h("h1.lc2-q", { id: "kn-h", tabindex: "-1" }, `${row.name}'s starter plan`),
      h("div.kn-box", h("h2.kn-h", "Best rewards"), h("p", g.rewards)),
      h("div.kn-box", h("h2.kn-h", "Session length"), h("p", `${g.minutes} minute${g.minutes === 1 ? "" : "s"} at a time. Stop while they still want more.`)),
      g.startSkills.length ? h("div.kn-box", h("h2.kn-h", "Start with"), h("ul.kn-skills", g.startSkills.map((id) => h("li", h("a.kn-skill", { href: `#/train/${id}`, "data-k": `kn-go-${id}` }, h("span", { "aria-hidden": "true" }, SKILL_E[id] || skillEmoji(id)), h("b", skillName(byId[id])), h("span.kn-arrow", { "aria-hidden": "true" }, "›")))))) : null,
      focusNote ? h("p.kn-focus", "🎯 ", h("b", `${skillName(byId[focusNote])}`), " is this week's skill. Change it any time on Train.") : null,
      g.tips.length ? h("div.kn-box", h("h2.kn-h", "Kind tips"), g.tips.map((x) => h("p", x))) : null,
      h("p.small.muted", "This is a snapshot of today, not a label. It can change, and you can redo it any time. No XP for answers."),
      h("a.btn.btn-blue.wide", { href: "#/home", "data-k": "kn-home" }, "Go to Home"),
      h("button.btn.btn-line.wide", { type: "button", "data-k": "kn-redo", onclick: () => { i = 0; show(); } }, "Change my answers")));
    stage.querySelector("h1").focus({ preventScroll: true });
  };
  show();
}

function xIcon() {
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "0 0 24 24"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = '<path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" fill="none"/>';
  return s;
}
