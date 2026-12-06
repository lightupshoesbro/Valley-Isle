/* Native Isle offline cache. Network first so updates show up right away; the cache is the fallback. */
const CACHE = "native-isle-v2";
const FILES = ["./", "index.html", "style.css", "manifest.webmanifest", "lib/three.min.js", "data.js", "defs.js", "bug3d.js", "plant3d.js", "core.js", "art2d.js", "sprites.js", "backdrops.js", "island.js", "battle.js", "ui.js", "minigames.js", "ui2.js", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())) });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())) });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r }).catch(() => caches.match(e.request)));
});
