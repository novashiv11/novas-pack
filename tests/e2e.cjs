// End-to-end journeys at 390 and 360 px, light and dark. Fails on: console/page errors, CSP violations, sideways
// scroll, tap targets under 44 px, or any broken step. Run: node tests/e2e.cjs
const { chromium } = require("./pw.cjs");
const serve = require("./serve.cjs");
const fails = [];
const check = (cond, msg) => { if (!cond) fails.push(msg); };

async function phone(b, base, { w, dark, day0 = "2026-12-09T09:00:00" }) {
  const ctx = await b.newContext({ viewport: { width: w, height: w === 360 ? 640 : 844 }, isMobile: true, hasTouch: true, colorScheme: dark ? "dark" : "light" });
  await ctx.clock.install({ time: new Date(day0) });
  const pg = await ctx.newPage(); const errs = []; pg.setDefaultTimeout(8000);
  pg.on("pageerror", (e) => errs.push(e.message));
  pg.on("console", (m) => { const t = m.text(); if (/Content Security Policy/i.test(t) || (m.type() === "error" && !/clips\//.test(t))) errs.push(t.slice(0, 160)); });
  const go = async (h) => { await pg.goto(base + h, { waitUntil: "networkidle" }); await pg.waitForTimeout(350); };
  const tag = `${w}${dark ? "d" : "l"}`;
  const audit = async (where) => {
    const r = await pg.evaluate(() => ({
      ovf: document.scrollingElement.scrollWidth > document.scrollingElement.clientWidth + 1,
      small: [...document.querySelectorAll("main a, main button, nav a, .appbar button, dialog[open] button, dialog[open] a")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && r.height < 43.5; }).map((e) => e.dataset.k || e.innerText.trim().slice(0, 20)),
    }));
    check(!r.ovf, `${tag} ${where}: sideways scroll`);
    check(!r.small.length, `${tag} ${where}: small targets ${r.small.join(", ")}`);
  };
  return { ctx, pg, errs, go, audit, tag };
}

async function onboard(P, sp = "dog", name = "Bran") {
  await P.go("#/welcome/add"); await P.pg.locator(`label[for="ob-Species-${sp}"]`).click(); await P.pg.waitForTimeout(300);
  for (let i = 0; i < 12; i++) {
    if (await P.pg.locator('[data-k="ob-name"]').isVisible().catch(() => false)) await P.pg.locator('[data-k="ob-name"]').fill(name);
    if ((await P.pg.evaluate(() => location.hash)) === "#/welcome/add/done") { await P.pg.locator('[data-k="ob-next"]').click(); await P.pg.waitForTimeout(600); break; }
    if (!(await P.pg.locator('[data-k="ob-next"]').count())) break;
    await P.pg.locator('[data-k="ob-next"]').click(); await P.pg.waitForTimeout(450);
  }
  check((await P.pg.evaluate(() => location.hash)) === "#/home", `${P.tag} onboarding ${sp} ends on Home`);
}
const closeAll = async (pg) => { while (await pg.locator("dialog[open]").count()) { await pg.keyboard.press("Escape"); await pg.waitForTimeout(250); } };
const state = (pg) => pg.evaluate(async () => { const { S } = await import("/js/state.js"); return { pets: S.pets.length, events: S.events.map((e) => e.type), traits: S.pets[0] && S.pets[0].traits, focus: S.settings.focus }; });

(async () => {
  const srv = await serve(); const b = await chromium.launch();
  for (const cfg of [{ w: 390, dark: false }, { w: 360, dark: true }]) {
    const P = await phone(b, srv.url, cfg); const { pg, go, audit, tag } = P;
    try {
    await go("#/welcome"); await audit("welcome");
    await onboard(P);
    // Today: one tap logs, Undo removes it
    await go("#/home"); await audit("home");
    await pg.locator('[data-k="td-walk"]').click(); await pg.waitForTimeout(700);
    check((await state(pg)).events.includes("walk"), `${tag} one tap logs a walk`);
    await pg.locator('[data-k="toast-undo"]').click(); await pg.waitForTimeout(500);
    check(!(await state(pg)).events.includes("walk"), `${tag} Undo removes the walk`);
    await pg.waitForTimeout(1300); await pg.locator('[data-k="td-meals"]').click(); await pg.waitForTimeout(1300);
    await closeAll(pg);
    await pg.locator('[data-k="td-log"]').click(); await pg.waitForTimeout(400); await audit("+ sheet");
    check(await pg.locator("dialog[open]").count() === 1, `${tag} + Log opens the sheet`); await closeAll(pg);
    // Know your pet → weekly skill
    await go("#/know");
    for (let i = 0; i < 14; i++) {
      if (await pg.locator("[data-k=kn-redo]").count()) break;
      const opt = pg.locator('main [data-k^="kn-"]:not([data-k=kn-back]):not([data-k=kn-close]):not([data-k=kn-skip]):not([data-k=kn-next]):not([data-k=kn-home])').first();
      if (await opt.count()) { await opt.click().catch(() => {}); await pg.waitForTimeout(300); }
      const nx = pg.locator("[data-k=kn-next]"); if ((await nx.count()) && (await nx.isVisible())) { await nx.click().catch(() => {}); await pg.waitForTimeout(300); }
    }
    const st = await state(pg); check(st.traits && st.traits.loves, `${tag} Know your pet saves traits`); check(st.focus, `${tag} Know your pet sets this week's skill`);
    await audit("know result");
    // Train, a skill, log after, mission complete
    await go("#/train"); await audit("train");
    await go("#/train/heel"); await audit("skill heel");
    await go("#/train/recall/start"); await pg.locator('[data-k="timer-already"]').click(); await pg.locator('[data-k="mood-3"]').click(); await pg.waitForTimeout(1500);
    check((await state(pg)).events.includes("training"), `${tag} log-after saves a session`);
    check(await pg.locator("dialog[open]").count() >= 1, `${tag} Mission complete shows`); await closeAll(pg);
    // Challenge from level 2
    await pg.evaluate(async () => { const st = await import("/js/state.js"); await st.save("pets", { ...st.S.pets[0], placement: { recall: 3 } }); });
    await go("#/train/recall"); await pg.locator("[data-k=ch-roll]").first().click(); await pg.waitForTimeout(300);
    await pg.locator("[data-k=ch-start]").click(); await pg.waitForTimeout(700);
    check(/Challenge/.test(await pg.locator("[data-k=timer-status]").innerText().catch(() => "")), `${tag} challenge reaches the timer`); await closeAll(pg);
    // Health, Unwell, More, Memories, Journal
    for (const r of ["#/health", "#/health/unwell", "#/health/food", "#/health/vet", "#/adventures", "#/trainer", "#/more", "#/more/memories", "#/more/badges", "#/journal"]) { await go(r); await audit(r); }
    check(!/\bdiagnos(is|e)\b.*:/i.test(await pg.locator("main").innerText()), `${tag} no diagnosis text`);
    // backup keeps safe photos and drops unsafe ones
    const bk = await pg.evaluate(async () => { const st = await import("/js/state.js"); const db = await import("/js/db.js"); const p = st.S.pets[0];
      await st.save("events", { id: "ph1", petId: p.id, type: "walk", at: Date.now(), photo: "data:image/jpeg;base64,AAAA" });
      await st.save("events", { id: "ph2", petId: p.id, type: "walk", at: Date.now(), photo: "javascript:alert(1)" });
      const v = db.validateBackup(JSON.parse(JSON.stringify(await db.exportData())));
      return { ok: !!v.data.events.find((e) => e.id === "ph1").photo, bad: !v.data.events.find((e) => e.id === "ph2").photo }; });
    check(bk.ok && bk.bad, `${tag} backup photo validation`);
    // injection probes
    await go("#/train/%3Cimg%20src=x%20onerror=alert(1)%3E"); check(!(await pg.locator("img[src=x]").count()), `${tag} route injection blocked`);
    await pg.goto(srv.url + "card.html?name=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E", { waitUntil: "networkidle" }); check(!(await pg.locator("img[src=x]").count()), `${tag} card.html injection blocked`);
    } catch (e) { fails.push(`${tag} journey stopped: ${e.message.split("\n")[0]}`); }
    check(!P.errs.length, `${tag} console/page errors: ${P.errs.slice(0, 3).join(" | ")}`);
    await P.ctx.close();
  }
  // a cat and the sample pet
  const C = await phone(b, srv.url, { w: 390, dark: false }); await onboard(C, "cat", "Miso");
  for (const r of ["#/home", "#/train", "#/train/cat-carrier"]) { await C.go(r); await C.audit("cat " + r); }
  const S2 = await phone(b, srv.url, { w: 390, dark: true }); await S2.go("#/ready"); await S2.pg.locator("[data-k=ready-peek]").click(); await S2.pg.waitForTimeout(1200);
  for (const r of ["#/home", "#/train", "#/health", "#/more"]) { await S2.go(r); await S2.audit("sample " + r); }
  check(!C.errs.length && !S2.errs.length, `cat/sample errors: ${[...C.errs, ...S2.errs].slice(0, 3).join(" | ")}`);
  await b.close(); srv.close();
  if (fails.length) { console.error(`E2E FAILED (${fails.length}):\n - ` + fails.join("\n - ")); process.exit(1); }
  console.log("E2E passed: 2 phones × (welcome, onboarding, Today, Undo, + sheet, Know your pet, train, log-after, challenge, 10 screens, backup, injection) + cat + sample pet");
})().catch((e) => { console.error("E2E crashed:", e.message); process.exit(1); });
