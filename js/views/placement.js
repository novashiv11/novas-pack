// The level check, Duolingo-style: one question per screen, big tap cards, a progress bar, then a result screen that
// goes straight into the first 1-minute win. It sets a starting level per skill (pet.placement, 0–4). No XP for answers:
// XP is for what you do from today, and badges still need a level reached by practice.

import { pet, save } from "../state.js";
import { h, put, motionOK, buzz } from "../util.js";
import { subBar, NOVA } from "./parts.js";
import { skillsFor } from "../logic.js";
import { skillName, confetti } from "./gameui.js";
import { saveError } from "../forms.js";
import { doNow } from "./doitnow.js";

// Answer i sets level i: 0 not yet · 1 getting the idea · 2 at home · 3 garden or quiet place · 4 on walks or the street.
export const QUIZ = {
  recall: { e: "📣", q: "You call {name}. They…", a: ["Don't come yet", "Sometimes come", "Come, at home", "Come in the garden too", "Come on walks too"] },
  "loose-lead": { e: "🦮", q: "On the lead, {name}…", a: ["Pulls a lot", "Walks nicely a few steps", "Walks nicely at home or garden", "Walks nicely on quiet streets", "Walks nicely on busy streets"] },
  settle: { e: "🛏️", q: "On a mat or bed, {name}…", a: ["Won't stay", "Stays a few seconds", "Relaxes at home", "Relaxes away from home", "Relaxes even somewhere busy"] },
  "leave-it": { e: "✋", q: "Food drops. You say \"leave it\". {name}…", a: ["Grabs it", "Leaves it if I cover it", "Leaves it at home", "Leaves it in the park", "Leaves it on walks"] },
  "wait-doors": { e: "🚪", q: "The front door opens. {name}…", a: ["Bolts out", "Waits if I block", "Waits at home doors", "Waits at the gate too", "Waits at any door"] },
  handling: { e: "🖐️", q: "You touch {name}'s paws and ears…", a: ["Pulls away", "OK with treats", "Relaxed at home", "Relaxed with visitors", "Relaxed at the vet"] },
  "cat-carrier": { e: "🧳", q: "The carrier comes out. {name}…", a: ["Hides", "Sniffs from afar", "Goes in for treats", "Calm when carried", "Calm at the vet"] },
  "cat-handling": { e: "🐾", q: "You touch {name}'s paws…", a: ["Pulls away", "OK with treats", "Relaxed at home", "Lets me see a claw", "Calm for a trim"] },
  // Cats and rabbits (v10): answers 1–4 read back each skill's own ladder in data/skills.js.
  "cat-target": { e: "👆", q: "You hold out a finger near {name}'s nose. They…", a: ["Ignore it", "Touch it when it's right by their nose", "Step over to touch it at the side", "Follow it a few steps", "Follow it onto a mat or the scales"] },
  "cat-come": { e: "🔔", q: "You shake the treat pot. {name}…", a: ["Doesn't come yet", "Comes when right next to me", "Comes from across the room", "Comes from another room", "Comes from anywhere at home"] },
  "cat-sit": { e: "🪑", q: "You hold a treat over {name}'s head. They…", a: ["Stand or reach up", "Sit for the treat lure", "Sit for a small hand signal", "Sit on the word alone", "Sit in new spots too"] },
  "cat-high-five": { e: "🙌", q: "You hold a closed hand by {name}'s paw. They…", a: ["Just sniff it", "Lift a paw", "Tap my hand", "High-five my open palm", "High-five on the cue alone"] },
  "rabbit-come": { e: "🐇", q: "You say {name}'s name or shake the pellet pot. They…", a: ["Don't come yet", "Come when right beside me", "Hop over from a few hops away", "Come from across the room", "Come from out of sight"] },
  "rabbit-target": { e: "🥢", q: "You hold a target stick near {name}'s nose. They…", a: ["Ignore it", "Touch it", "Hop once to touch it", "Follow it a few hops", "Follow it onto a mat or the scales"] },
  "rabbit-carrier": { e: "🧳", q: "The carrier is out, door open. {name}…", a: ["Hides or thumps", "Hops in for a pellet", "Rests inside", "Stays calm with the door closed", "Stays calm when it's carried"] },
  // Advanced (v10): answers 1–4 read back each skill's own ladder in data/skills.js (heel uses the default one).
  heel: { e: "🎖️", q: "You say \"heel\" and set off. {name}…", a: ["Wanders off or pulls", "Stays by my leg indoors, for a few steps", "Stays by my leg at home, with life going on", "Stays by my leg in the garden", "Stays by my leg on the street"] },
  "distance-down": { e: "📡", q: "You ask for \"down\" from a few steps away. {name}…", a: ["Walks over to me first", "Lies down from one step away", "Lies down from three steps away", "Lies down from metres away, in the garden", "Lies down from metres away, in a quiet park"] },
  "emergency-stop": { e: "🛑", q: "You say \"stop!\". {name}…", a: ["Keeps going", "Stops when standing, at home", "Stops when walking towards me", "Stops when trotting in the garden", "Stops when running, in a safe space"] },
  place: { e: "🛏️", q: "You say \"bed\". {name}…", a: ["Doesn't go yet", "Goes when I stand by the bed", "Goes from a few steps away", "Goes from across the room", "Goes from another room"] },
  "find-it": { e: "👃", q: "You hide a treat and say \"find it!\". {name}…", a: ["Doesn't search yet", "Finds it under cups, watching me hide it", "Finds it under cups, hidden out of sight", "Finds it around one room", "Finds it across two rooms"] },
  "roll-over": { e: "🌀", q: "You lure {name} from a down on a soft rug…", a: ["Stays put", "Leans onto one hip", "Goes onto their side", "Rolls all the way over", "Rolls over for a small hand signal"] },
  "back-up": { e: "↩️", q: "You step towards {name} in a hallway. They…", a: ["Stand still or step forward", "Take one step back", "Take three steps back", "Back up in a room, on the word", "Back up in the garden, on the word"] },
  "leg-weave": { e: "∞", q: "You stand with your feet apart. {name}…", a: ["Won't go through", "Go through for a treat", "Go round one leg as I step", "Weave slowly as I walk", "Weave on a small hand signal"] },
  "go-round": { e: "🔶", q: "You show {name} a cone and a treat. They…", a: ["Ignore the cone", "Follow the treat round it", "Go round with a small lure", "Go round when I point", "Go round from a few steps away"] },
  "whistle-recall": { e: "🔔", q: "You toot the whistle. {name}…", a: ["Don't know it yet", "Look for a treat", "Come from a few steps, at home", "Come across the garden", "Come in a safe space, on a long line"] },
  "polite-passing": { e: "🐕", q: "Another dog appears. {name}…", a: ["Gets worried or pulls", "Stays calm from very far away", "Stays calm across a field", "Stays calm on a wide path", "Stays calm passing on the street"] },
  "cafe-settle": { e: "☕", q: "You sit down somewhere new. {name}…", a: ["Won't settle", "Lies on the mat at home", "Settles while I sit at home", "Settles somewhere new", "Settles at a quiet cafe"] },
};
const DOTS = ["·", "L1", "L2", "L3", "L4"];

/** Skills this pet can take the level check for. */
export const quizSkills = (p) => (p ? skillsFor(p).filter((s) => QUIZ[s.id]) : []);

// What Nova says once an answer is tapped (the slide-up banner). No right or wrong here: it just reads the answer back.
const REACT = ["Okay, a fresh start. Everyone has one.", "Getting the idea. Good.", "Solid at home.", "Even outside the house. Nice.", "On real walks too. Impressive."];
// Cats, rabbits and the rest don't do walks: their answers climb by steps, not places.
const REACT_PET = ["Okay, a fresh start. Everyone has one.", "Getting the idea. Good.", "Solid progress.", "That's a real skill now. Nice.", "Top of the class. Impressive."];

export function placement(main) {
  const p = pet();
  const skills = quizSkills(p);
  if (!p || p.sample || !skills.length) {
    put(main, subBar("Level check", "#/home", "Back to Home"), h("p.empty", p && p.sample ? "The sample has its levels already. Add your own pet to do the level check." : "There's no level check for this pet yet."));
    return;
  }
  const cur = p.placement || {};
  const picked = {};
  skills.forEach((s) => { picked[s.id] = Number.isInteger(cur[s.id]) ? cur[s.id] : null; });
  let i = 0, locked = false;
  const stage = h("div.lp-stage.lc2");
  const fill = h("span");
  const bar = h("div.lc2-bar", { role: "progressbar", "aria-label": "Level check progress", "aria-valuemin": "0", "aria-valuemax": String(skills.length) }, fill);
  const close = h("a.lp-x", { href: "#/home", "data-k": "lc-close" }, h("span.vh", "Skip the level check"), xIcon());
  const banner = h("div.lp-fb.lc-fb", { "aria-live": "polite" });
  put(main, h("div.lp.lc-flow", h("header.lp-top", close, bar), stage, banner));

  const show = () => {
    locked = false;
    banner.className = "lp-fb lc-fb"; banner.replaceChildren();
    bar.setAttribute("aria-valuenow", String(i));
    fill.style.width = `${(i / skills.length) * 100}%`;
    if (i >= skills.length) return results();
    const s = skills[i], def = QUIZ[s.id];
    const card = h(`section.lc2-card${motionOK() ? ".in" : ""}`, { "aria-labelledby": "lc2-q" },
      h("div.lc2-emoji", { "aria-hidden": "true" }, def.e),
      h("p.lc2-skill", `${i + 1} of ${skills.length} · ${skillName(s)}`),
      h("h1.lc2-q", { id: "lc2-q", tabindex: "-1" }, def.q.replace(/\{name\}/g, p.name)),
      h("div.lc2-opts", def.a.map((label, n) => h(`button.lc2-opt${picked[s.id] === n ? ".on" : ""}`, { type: "button", "data-k": `lc-${s.id}-${n}`, onclick: (e) => {
        if (locked) return;
        locked = true;
        picked[s.id] = n;
        buzz(10);
        card.querySelectorAll(".lc2-opt").forEach((b) => { b.classList.remove("on"); b.disabled = b !== e.currentTarget; });
        e.currentTarget.classList.add("on");
        banner.className = "lp-fb lc-fb show";
        banner.replaceChildren(h("div.fb-body", h("p.fb-title", h("img.disc", { src: NOVA, alt: "", width: "36", height: "36" }), n ? `Level ${n}: noted.` : "Noted."), h("p.fb-text", (p.species === "dog" ? REACT : REACT_PET)[n])));
        setTimeout(() => { i++; show(); }, motionOK() ? 700 : 0);
      } }, h("span.lc2-lv", { "aria-hidden": "true" }, DOTS[n]), h("span", label)))),
      h("div.lc2-foot",
        i > 0 ? h("button.linkish", { type: "button", "data-k": "lc-back", onclick: () => { if (locked) return; i--; show(); } }, "← Back") : h("span"),
        h("button.linkish", { type: "button", "data-k": "lc-notsure", onclick: () => { if (locked) return; picked[s.id] = 0; i++; show(); } }, "Not sure")));
    stage.replaceChildren(card);
    card.querySelector("h1").focus({ preventScroll: true });
  };

  const results = async () => {
    const placementRow = {};
    for (const s of skills) if (Number.isInteger(picked[s.id]) && picked[s.id] > 0) placementRow[s.id] = picked[s.id];
    const row = { ...p, placedAt: Date.now() };
    if (Object.keys(placementRow).length) row.placement = placementRow; else delete row.placement;
    try { await save("pets", row, { quiet: true }); } catch (ex) { stage.replaceChildren(h("p.form-error", saveError(ex))); return; }
    // The first win practises the skill that needs it most (lowest level; the first one on a tie).
    // Advanced skills are a choice, not a first win: they count only when every other skill is past level 2.
    const basics = skills.filter((s) => s.level !== "Advanced");
    const pool = basics.some((s) => (picked[s.id] || 0) < 3) ? basics : skills;
    const weakest = pool.reduce((m, s) => ((picked[s.id] || 0) < (picked[m.id] || 0) ? s : m), pool[0]).id;
    if (motionOK()) confetti();
    close.querySelector(".vh").textContent = "Back to Home";
    stage.replaceChildren(h(`section.lc2-card.lc2-done${motionOK() ? ".in" : ""}`, { "aria-labelledby": "lc2-done-h" },
      h("img.lp-nova", { src: NOVA, alt: "", width: "96", height: "96" }),
      h("h1.lc2-q", { id: "lc2-done-h", tabindex: "-1" }, `Here's where ${p.name} starts`),
      h("ul.lc2-res", skills.map((s) => h("li", h("span", { "aria-hidden": "true" }, QUIZ[s.id].e), h("b", skillName(s)), h("span.lc2-lv.on", `L${picked[s.id] || 0}`)))),
      h("p.small.muted", "No XP for answers. XP is for what you do from today."),
      h("button.btn.btn-blue.wide", { type: "button", "data-k": "lc-first-win", onclick: () => { location.hash = "#/home"; setTimeout(() => doNow(row, weakest), 50); } }, "▶ Do your first 1-minute win"),
      h("a.btn.btn-line.wide", { href: "#/home", "data-k": "lc-home" }, "Go to Home")));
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
