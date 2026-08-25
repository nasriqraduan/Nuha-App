/* ============================================================
   Offline cache.

   Cache-first so the app opens instantly and keeps working with
   no connection — the point of the whole exercise, since this is
   meant to survive a car journey.

   The scope is derived from where this file is served rather than
   assumed to be the site root, so the same worker is correct on a
   GitHub Pages project path (/Nuha-App/) and at a domain root.
   ============================================================ */
const CACHE = 'nuha-bakery-__BUILD__';

/* e.g. "/Nuha-App/" on Pages, "/" at a root deploy */
const BASE = new URL('./', self.location).pathname;
const SHELL = BASE + 'index.html';

/* Stamped in at build time by the precache-service-worker plugin in
   vite.config.ts — the hashed JS/CSS plus the static public files.
   These must be cached during install, because on a first visit the
   page is not yet controlled and its requests never reach the fetch
   handler below. */
const ASSETS = /*__PRECACHE__*/[];

const CORE = [BASE, SHELL, ...ASSETS.map(f => BASE + f)];

/* Ignore Vary when matching.

   Vite marks its bundles `crossorigin`, so the browser sends an
   Origin header for them; many static hosts answer with
   `Vary: Origin`. The precache requests carry no Origin, so a
   strict match would miss every asset and the app would come up
   blank offline despite being fully cached. Matching by URL is
   what we actually want here — these are immutable, hash-named
   files with one representation each. */
const MATCH = { ignoreVary: true };

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      // addAll is all-or-nothing, so cache entries individually:
      // one missing optional file must not sink the whole install
      .then(c => Promise.all(CORE.map(u => c.add(u).catch(() => undefined))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  /* The display fonts come from Google Fonts. Cache them on the
     first online visit so the app looks identical offline instead
     of dropping to a system fallback. These are opaque cross-origin
     responses, which is fine — we only ever replay them. */
  if (url.host === 'fonts.googleapis.com' || url.host === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(req, MATCH).then(hit => hit ?? fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy)).catch(() => undefined);
        return res;
      })).catch(() => Response.error()),
    );
    return;
  }

  // anything else cross-origin is none of our business
  if (url.origin !== self.location.origin) return;

  // Navigations: serve the cached shell first so a cold, offline
  // launch from the home screen still opens.
  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match(SHELL, MATCH).then(hit => hit ?? fetch(req).catch(() => caches.match(SHELL, MATCH))),
    );
    return;
  }

  event.respondWith(
    caches.match(req, MATCH).then(hit => {
      if (hit) return hit;
      return fetch(req)
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => undefined);
          }
          return res;
        })
        .catch(() => Response.error());
    }),
  );
});
