// Nova's Pack service worker: makes the app work offline. It only ever talks to this site.
//
// When you change any app file, bump VERSION so every phone fetches the new files.
// A new version downloads every file in ASSETS in the background, all or nothing, then waits. The app shows
// "Update ready"; tapping it sends SKIP_WAITING, this worker takes over and the page reloads. Until then the app keeps
// running the version it started with, so old and new files are never mixed. ASSETS must list only files that exist.
const VERSION = "2026-12-09-v15-1";
const CACHE = `novas-pack-${VERSION}`;
const CLIPS = "novas-pack-clips";

const ASSETS = [
  "./", "index.html", "app.css", "site.css", "css/studio.css", "css/visuals.css", "css/v7-ui.css", "css/v7-home.css", "css/v7-train.css", "css/v7-health.css", "css/v7-more.css", "css/v8-feel.css", "css/v9-home.css", "css/v9-train.css", "css/v9-health.css", "css/v9-more.css", "css/v9-ui.css", "manifest.webmanifest",
  "js/app.js", "js/install.js", "js/db.js", "js/ics.js", "js/util.js", "js/state.js", "js/logic.js", "js/forms.js", "js/sample.js", "js/sound.js", "js/views/recap.js", "js/views/challenge.js", "js/views/know.js",
  "js/game.js", "js/sharecard.js", "js/cartoon.js", "js/views/doitnow.js", "js/views/placement.js", "js/views/studio.js", "js/views/ready.js", "js/views/today.js", "data/stickers.js", "data/easysteps.js", "data/media.js", "data/scenes.js", "js/scenes.js",
  "js/views/parts.js", "js/views/welcome.js", "js/views/home.js", "js/views/gameui.js", "js/views/training.js", "js/views/adventures.js",
  "js/views/trainer.js", "js/views/journal.js", "js/views/health.js", "js/views/food.js", "js/views/more.js",
  "data/skills.js", "data/care.js", "data/adventures.js", "data/academy.js", "data/quotes.js",
  "fonts/bricolage-grotesque-latin.woff2", "fonts/plus-jakarta-sans-latin.woff2",
  "img/brand/nova-head.svg", "img/icons/icon-192.png", "img/icons/icon-512.png", "img/icons/icon-maskable-512.png",
  "favicon.svg", "favicon.ico", "apple-touch-icon.png",
  "card.html", "card.js", "site.js", "privacy.html",
];
const PRECACHED = new Set(ASSETS.map((u) => new URL(u, self.location).href));

self.addEventListener("install", (event) => {
  // addAll is all or nothing: if any file fails, the install fails and the current version keeps running.
  // No skipWaiting here: the new version waits until the person taps "Update".
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS.map((url) => new Request(url, { cache: "reload" })))));
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith("novas-pack-") && key !== CACHE && key !== CLIPS) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/clips/")) { event.respondWith(clip(req)); return; }
  if (req.method !== "GET") return;
  event.respondWith(cached(req, event));
});

// App files come only from this version's cache (they change together, with VERSION). Anything else: cache first,
// then refresh the cached copy in the background.
async function cached(req, event) {
  const cache = await caches.open(CACHE);
  const url = new URL(req.url);
  const key = url.origin + url.pathname; // ignore ?name=… so card.html works offline too
  const hit = await cache.match(key) || (req.mode === "navigate" ? await cache.match("./") : null);
  if (hit && (PRECACHED.has(key) || req.mode === "navigate")) return hit;
  const fresh = fetch(req).then((res) => {
    if (res && res.ok && res.type === "basic") cache.put(key, res.clone()).catch(() => {});
    return res;
  }).catch(() => null);
  if (hit) { event.waitUntil(fresh); return hit; }
  return (await fresh) || new Response("Offline, and this page isn't saved yet.", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

// Training clips are optional files Shiv drops into /clips. A missing clip answers 204 (no content)
// instead of a 404, so the app can quietly show "Clip coming soon". Clips you've watched work offline.
async function clip(req) {
  const cache = await caches.open(CLIPS);
  const key = new Request(req.url, { method: "GET" });
  try {
    const res = await fetch(req);
    if (res.ok) {
      if (req.method === "GET" && res.status === 200) cache.put(key, res.clone()).catch(() => {});
      return res;
    }
  } catch { /* offline */ }
  const hit = await cache.match(key);
  if (hit) return req.method === "HEAD" ? new Response(null, { status: 200, headers: hit.headers }) : hit;
  return new Response(null, { status: 204 });
}

// ---------- v15 daily nudge (opt-in, Android installed app only; nothing leaves the phone) ----------
// More → "Daily nudge" registers a periodic sync. When the phone wakes the app (it decides when, roughly daily),
// we look on this phone only: if nothing was logged today and it's evening, one kind notification. Never guilt.
function idb(op) {
  return new Promise((resolve) => {
    const open = indexedDB.open("novas-pack");
    open.onerror = () => resolve(null);
    open.onsuccess = () => { try { op(open.result, resolve); } catch { resolve(null); } };
  });
}
const getAll = (db, store) => new Promise((res) => { try { const r = db.transaction(store).objectStore(store).getAll(); r.onsuccess = () => res(r.result || []); r.onerror = () => res([]); } catch { res([]); } });
self.addEventListener("periodicsync", (event) => {
  if (event.tag !== "daily-nudge") return;
  event.waitUntil((async () => {
    const now = new Date();
    if (now.getHours() < 17 || now.getHours() >= 22) return; // evenings only
    if (self.Notification && Notification.permission !== "granted") return; // switched off in the phone's settings
    const data = await idb(async (db, done) => {
      const [pets, events, settings] = await Promise.all([getAll(db, "pets"), getAll(db, "events"), getAll(db, "settings")]);
      done({ pets, events, settings });
    });
    if (!data) return;
    const set = Object.fromEntries(data.settings.map((s) => [s.key, s.value]));
    if (!set.dailyNudge) return;
    const day = new Date(now); day.setHours(0, 0, 0, 0);
    const today = `${day.getFullYear()}-${day.getMonth() + 1}-${day.getDate()}`; // local date
    if (set.nudgedOn === today) return;
    const pet = data.pets.find((p) => !p.sample && !p.archivedAt && p.id === set.currentPet) || data.pets.find((p) => !p.sample && !p.archivedAt);
    if (!pet) return;
    if (data.events.some((e) => e.petId === pet.id && e.at >= day.getTime())) return; // already showed up today
    await idb((db, done) => { const tx = db.transaction("settings", "readwrite"); tx.objectStore("settings").put({ key: "nudgedOn", value: today }); tx.oncomplete = () => done(); tx.onerror = () => done(); });
    await self.registration.showNotification(`${pet.name}'s evening`, {
      body: "A walk, a meal, a minute of play: one tap is enough. Or just enjoy the evening.",
      icon: "img/icons/icon-192.png", badge: "img/icons/icon-192.png", tag: "daily-nudge", data: { url: "./#/home" },
    });
  })());
});
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "./#/home";
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const open = all.find((c) => c.url.startsWith(self.registration.scope));
    if (open) { await open.focus(); open.navigate && open.navigate(url); } else await self.clients.openWindow(url);
  })());
});
