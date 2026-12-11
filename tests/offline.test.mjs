// The offline cache (sw.js ASSETS) lists every module the app imports and every stylesheet, and nothing missing.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
const R = path.join(path.dirname(new URL(import.meta.url).pathname), "..");
const sw = fs.readFileSync(path.join(R, "sw.js"), "utf8");
const assets = new Set([...sw.matchAll(/"([^"]+\.(?:js|css|html|webmanifest|png|jpg|svg|woff2|ico))"/g)].map((m) => m[1]));
test("every imported module and stylesheet is cached for offline use", () => {
  const seen = new Set(), stack = ["js/app.js", "js/install.js"];
  while (stack.length) {
    const f = stack.pop(); if (seen.has(f) || !fs.existsSync(path.join(R, f))) continue; seen.add(f);
    const src = fs.readFileSync(path.join(R, f), "utf8");
    for (const m of src.matchAll(/(?:import|from)\s*\(?\s*["'](\.{1,2}\/[^"']+)["']/g)) stack.push(path.normalize(path.join(path.dirname(f), m[1])));
  }
  const css = [...fs.readFileSync(path.join(R, "index.html"), "utf8").matchAll(/href="([^"]+\.css)"/g)].map((m) => m[1]);
  for (const f of [...seen, ...css]) assert.ok(assets.has(f), `${f} is missing from sw.js ASSETS`);
});
test("everything in the offline cache exists", () => {
  for (const f of assets) assert.ok(fs.existsSync(path.join(R, f)), `${f} is listed in sw.js but doesn't exist`);
});
test("the service worker VERSION is set", () => { assert.match(sw, /const VERSION = "\d{4}-\d{2}-\d{2}-[^"]+";/); });
