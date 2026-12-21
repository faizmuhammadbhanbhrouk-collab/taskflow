/* STC Developers — Offline Mode service worker.
   IMPORTANT: this file must sit beside index.html on the live site
   (repo root) so it can control the whole portal. It caches the app
   page (all 304 assignments live inside it), the notes PDFs and the
   assignment images, so students can open everything with no internet.
   Progress saves on the device and syncs when the net
   returns. Bump OFFLINE_CACHE here AND in index.html together when
   cached files change in a way students must re-download. */
"use strict";

/* v2: v1 could store a *redirected* copy of index.html (Cloudflare
   Pages and Netlify redirect /index.html to /), and a browser refuses
   to serve a redirected response for a page navigation — so opening
   an assignment in a new tab while offline failed even though the
   page was "cached". v2 stores clean (non-redirected) copies only,
   and the version bump deletes the poisoned v1 cache on update. */
var OFFLINE_CACHE = "stc-offline-v17"; /* keep in sync with index.html */

var CORE_FILES = [
  "./",
  "./index.html",
  "assets/manifest.webmanifest",
  "assets/logo.png",
  "assets/python-logo.png",
  "assets/icon-512.png",
  "assets/icon-maskable-512.png",
  "assets/apple-touch-icon.png"
];

/* Store a response in the cache, re-wrapping it first if the server
   redirected (e.g. /index.html -> /). A redirected response kept
   as-is cannot be served for a navigation and breaks offline
   opening; the re-wrapped copy is a plain 200 with the same body. */
function putClean(cache, key, response) {
  if (!response || !response.ok) return Promise.resolve(false);
  if (!response.redirected) {
    return cache.put(key, response.clone()).then(function () { return true; });
  }
  return response.clone().blob().then(function (body) {
    return cache.put(key, new Response(body, {
      status: 200,
      headers: response.headers
    }));
  }).then(function () { return true; });
}

/* Same re-wrap for a cached response about to be served. */
function serveClean(response) {
  if (!response || !response.redirected) return Promise.resolve(response);
  return response.clone().blob().then(function (body) {
    return new Response(body, { status: 200, headers: response.headers });
  });
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(OFFLINE_CACHE).then(function (cache) {
      /* Cache each file on its own so one missing file cannot block
         the whole offline install. Notes PDFs and assignment images
         are added by the page's automatic background save / runtime
         caching, keeping this first install light on slow connections. */
      return Promise.all(CORE_FILES.map(function (file) {
        return fetch(file).then(function (response) {
          return putClean(cache, file, response);
        }).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      return Promise.all(names.map(function (name) {
        return name === OFFLINE_CACHE ? null : caches.delete(name);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var request = event.request;
  if (request.method !== "GET") return;

  var url;
  try { url = new URL(request.url); } catch (e) { return; }
  /* Supabase sync, fonts and assignment-preview CDNs always go to the
     network — never serve stale marks/progress from cache. */
  if (url.origin !== self.location.origin) return;

  /* Page loads: fresh copy when online, saved copy when offline.
     This is what lets the portal (and every assignment in it) open
     with no internet, while online students always get the newest
     version after a push. Assignments open in a new tab at
     "#assignment=...", so this navigation fallback is what an
     offline assignment click depends on. */
  if (request.mode === "navigate") {
    /* Poora portal ek hi bari file hai. Pehle har load network ka
       intezaar karta tha, is liye slow net par page khaali atka
       rehta tha chahe saved copy device par maujood ho. Ab: tez net
       par taza copy hi milti hai (1.8 second tak intezaar), us se
       zyada der ho to saved copy foran khul jati hai aur taza copy
       peeche se aa kar agli dafa ke liye save ho jati hai. Offline
       pehle jaisa hi hai. */
    var cachedPage = caches.match("./index.html", { ignoreSearch: true })
      .then(function (cached) {
        return cached || caches.match("./", { ignoreSearch: true });
      })
      .then(function (cached) {
        return cached ? serveClean(cached) : null;
      })
      .catch(function () { return null; });
    var networkPage = fetch(request).then(function (response) {
      if (response && response.ok) {
        var copy = response.clone();
        caches.open(OFFLINE_CACHE).then(function (cache) {
          putClean(cache, "./index.html", copy);
          putClean(cache, "./", response.clone());
        }).catch(function () {});
      }
      return response;
    });
    event.waitUntil(networkPage.catch(function () {}));
    event.respondWith(
      cachedPage.then(function (cached) {
        if (!cached) return networkPage;
        return Promise.race([
          networkPage.catch(function () { return cached; }),
          new Promise(function (resolve) {
            setTimeout(function () { resolve(cached); }, 1800);
          })
        ]);
      })
    );
    return;
  }

  /* Same-site files (notes PDFs, images, manifest, icons):
     saved copy first for instant offline opening, refreshed in the
     background whenever the internet is available. */
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then(function (cached) {
      var network = fetch(request).then(function (response) {
        if (response && response.ok) {
          caches.open(OFFLINE_CACHE).then(function (cache) {
            putClean(cache, request, response);
          });
        }
        return response;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
