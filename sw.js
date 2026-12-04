// Saves the page on the visitor's phone so repeat visits open instantly,
// even on a weak signal. The page itself is always checked for updates first;
// images, styles and scripts load from the saved copy and refresh in the background.
// Bump VERSION whenever you want every phone to drop its saved copy.
var VERSION = "links-v16";
var CORE = [
  "./",
  "index.html",
  "style.css?v=27",
  "config.js?v=27",
  "app.js?v=27",
  "favicon.svg",
  "images/avatar.jpg",
  "images/stf-logo-white.png",
  "images/michelle-logo.png",
  "images/lillian.jpg",
  "images/nolan.jpg",
  "images/maybelle.jpg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(VERSION)
      .then(function (c) { return Promise.all(CORE.map(function (u) { return c.add(u).catch(function () {}); })); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); })); })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  // Only handle this site and Google Fonts; analytics and outside links go straight to the network.
  var sameSite = url.origin === self.location.origin;
  var fonts = /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!sameSite && !fonts) return;

  // The page: try the network first so edits show up right away, fall back to the saved copy offline.
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (res) {
        var isHome = /\/(index\.html)?$/.test(url.pathname);
        if (res.ok && isHome) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put("./", copy); });
        }
        return res;
      }).catch(function () {
        return caches.match("./").then(function (r) { return r || caches.match("index.html"); });
      })
    );
    return;
  }

  // Everything else: answer from the saved copy instantly, refresh it in the background.
  e.respondWith(
    caches.open(VERSION).then(function (c) {
      return c.match(req).then(function (hit) {
        var net = fetch(req).then(function (res) {
          if (res && (res.ok || res.type === "opaque")) c.put(req, res.clone());
          return res;
        }).catch(function () { return hit; });
        return hit || net;
      });
    })
  );
});
