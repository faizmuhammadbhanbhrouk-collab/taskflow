/* STC Developers — Offline Mode service worker.
   IMPORTANT: this file must sit beside index.html on the live site
   (repo root) so it can control the whole portal. It caches the app
   page (all 304 assignments live inside it), the notes PDFs and the
   assignment images, so students can open everything with no internet.
   Progress and quiz marks save on the device and sync when the net
   returns. Bump OFFLINE_CACHE here AND in index.html together when
   cached files change in a way students must re-download. */
"use strict";

var OFFLINE_CACHE = "stc-offline-v1"; /* keep in sync with index.html */

var CORE_FILES = [
  "./",
  "./index.html",
  "assets/manifest.webmanifest",
  "assets/logo.png",
  "assets/icon-512.png",
  "assets/icon-maskable-512.png",
  "assets/apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(OFFLINE_CACHE).then(function (cache) {
      /* Cache each file on its own so one missing file cannot block
         the whole offline install. Notes PDFs and assignment images
         are added by the page's automatic background save / runtime
         caching, keeping this first install light on slow connections. */
      return Promise.all(CORE_FILES.map(function (file) {
        return cache.add(file).catch(function () {});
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
     version after a push. */
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).then(function (response) {
        if (response && response.ok) {
          var copy = response.clone();
          caches.open(OFFLINE_CACHE).then(function (cache) {
            cache.put("./index.html", copy);
          });
        }
        return response;
      }).catch(function () {
        return caches.match("./index.html", { ignoreSearch: true })
          .then(function (cached) { return cached || caches.match("./"); });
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
          var copy = response.clone();
          caches.open(OFFLINE_CACHE).then(function (cache) {
            cache.put(request, copy);
          });
        }
        return response;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
