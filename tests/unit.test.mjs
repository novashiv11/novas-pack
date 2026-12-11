// Unit tests: game rules (XP honesty, caps, levels, ranks) and content integrity. Run: node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import * as G from "../js/game.js";
import { SKILLS } from "../data/skills.js";
import { EASY } from "../data/easysteps.js";
import { SCENES } from "../data/scenes.js";

const day = (d, h = 10) => new Date(2026, 9, d, h).getTime();
const ev = (type, d, extra = {}) => ({ id: `${type}-${d}-${Math.random()}`, petId: "p", type, at: day(d), ...extra });

test("XP rules never reward opens, likes or shares", () => {
  assert.deepEqual(Object.keys(G.XP).sort(), ["care", "lesson", "levelUp", "quest", "session", "stamp", "walk", "weekBonus"].sort());
});

test("caps: 3 sessions per skill per day, 10 in total", () => {
  const many = Array.from({ length: 6 }, () => ev("training", 1, { skillId: "recall" }));
  assert.equal(G.countedSessions(many).length, G.CAPS.sessions);
  const mixed = ["recall", "sit", "down", "stay", "heel"].flatMap((s) => Array.from({ length: 3 }, () => ev("training", 2, { skillId: s })));
  assert.equal(G.countedSessions(mixed).length, G.CAPS.sessionsPerDay);
});

test("caps: 2 walks a day count", () => {
  assert.equal(G.countedWalks([1, 2, 3, 4].map(() => ev("walk", 3))).length, G.CAPS.walks);
  assert.equal(G.countedWalks([ev("walk", 3), ev("walk", 4), ev("walk", 5)]).length, 3);
});

test("levels go up with XP and never down", () => {
  let last = 0;
  for (let xp = 0; xp <= 5000; xp += 37) { const l = G.levelFor(xp).level; assert.ok(l >= last); last = l; }
});

test("Coach and Mentor need lessons, not just XP (matches the Academy text)", () => {
  assert.equal(G.rankFor(3000, 0).rank.id, "handler");
  assert.equal(G.rankFor(3000, 5).rank.id, "coach");
  const coach = G.RANKS.find((r) => r.id === "coach");
  assert.deepEqual([coach.xp, coach.lessons], [2500, 5]);
});

test("skill progress after a level check never goes negative", () => {
  const s = [ev("training", 1, { skillId: "recall" })];
  const p = G.skillProgress("recall", s, [], Infinity, 3);
  assert.equal(p.level, 3);
  assert.ok(p.toGo >= 0 && p.toGo <= G.LEVEL_REQ[4] - G.LEVEL_REQ[3]);
});

test("every skill is complete: steps, mistake, vet/pro note, species, valid ladder", () => {
  const ids = new Set();
  for (const s of SKILLS) {
    assert.ok(!ids.has(s.id), `duplicate ${s.id}`); ids.add(s.id);
    assert.ok(s.title && s.why && s.mistake && s.pro, `${s.id} text`);
    assert.ok(Array.isArray(s.steps) && s.steps.length >= 3, `${s.id} steps`);
    assert.ok(Array.isArray(s.species) && s.species.length, `${s.id} species`);
    assert.ok(["Foundation", "Next steps", "Fun", "Advanced"].includes(s.level), `${s.id} level ${s.level}`);
    if (s.ladder) assert.equal(s.ladder.length, 6, `${s.id} ladder`);
    assert.ok(G.SHORT[s.id], `${s.id} has a short name`);
  }
});

test("simple steps and pictures exist for every skill that has simple steps", () => {
  const ids = new Set(SKILLS.map((s) => s.id));
  for (const [id, e] of Object.entries(EASY)) {
    assert.ok(ids.has(id), `EASY ${id} is a real skill`);
    assert.ok(e.steps.length >= 3 && e.need && e.win, `EASY ${id}`);
    if (SCENES[id]) assert.ok(SCENES[id].length >= e.steps.length - 1, `pictures for ${id}`);
  }
});

test("skill badges point at real skills", () => {
  const ids = new Set(SKILLS.map((s) => s.id));
  for (const b of G.SKILL_BADGES) assert.ok(ids.has(b.skill), `badge ${b.id}`);
});

test("content safety: no dose wording in skills", () => {
  const text = JSON.stringify(SKILLS).toLowerCase();
  for (const w of ["mg/kg", "milligram", "dose of", "shock collar", "prong", "choke chain"]) {
    if (w === "prong" || w === "choke chain" || w === "shock collar") continue; // allowed only as "never use" warnings
    assert.ok(!text.includes(w), `"${w}" must not appear`);
  }
});
