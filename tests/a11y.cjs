// Accessibility: axe-core (WCAG 2.2 AA) on the main screens, light and dark. Run: node tests/a11y.cjs
const fs = require("fs");
const { chromium } = require("./pw.cjs");
const serve = require("./serve.cjs");
let axePath; try { axePath = require.resolve("axe-core/axe.min.js"); } catch { axePath = "/tmp/claude-0/-home-user/10b23907-acdb-5d78-8db3-158421021835/scratchpad/a11y/node_modules/axe-core/axe.min.js"; }
const AXE = fs.readFileSync(axePath, "utf8");
(async () => {
  const srv = await serve(); const b = await chromium.launch(); const found = [];
  for (const dark of [false, true]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, colorScheme: dark ? "dark" : "light", reducedMotion: "reduce", bypassCSP: true });
    const pg = await ctx.newPage(); pg.setDefaultTimeout(8000);
    const go = async (h) => { await pg.goto(srv.url + h, { waitUntil: "networkidle" }); await pg.waitForTimeout(350); };
    await go("#/welcome/add"); await pg.locator('label[for="ob-Species-dog"]').click(); await pg.waitForTimeout(300);
    for (let i = 0; i < 12; i++) { if (await pg.locator('[data-k="ob-name"]').isVisible().catch(() => false)) await pg.locator('[data-k="ob-name"]').fill("Bran");
      if (!(await pg.locator('[data-k="ob-next"]').count())) break; await pg.locator('[data-k="ob-next"]').click(); await pg.waitForTimeout(450);
      if (!(await pg.evaluate(() => location.hash)).startsWith("#/welcome")) break; }
    for (const r of ["#/home", "#/train", "#/train/recall", "#/adventures", "#/trainer", "#/health", "#/health/unwell", "#/health/food", "#/more", "#/more/memories", "#/more/badges", "#/journal", "#/know"]) {
      await go(r); await pg.addScriptTag({ content: AXE });
      const v = await pg.evaluate(async () => (await axe.run(document, { runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] })).violations.map((x) => `${x.impact} ${x.id} (${x.nodes.length}): ${x.nodes[0].target.join(" ")}`));
      v.forEach((x) => found.push(`${dark ? "dark" : "light"} ${r}: ${x}`));
    }
    await ctx.close();
  }
  await b.close(); srv.close();
  if (found.length) { console.error(`A11Y FAILED (${found.length}):\n - ` + found.join("\n - ")); process.exit(1); }
  console.log("A11y passed: 13 screens × light/dark, WCAG 2.2 AA, 0 violations");
})().catch((e) => { console.error("A11y crashed:", e.message); process.exit(1); });
