(function () {
  "use strict";
  var S = window.SITE || {};

  // ---------- Analytics ----------
  if (S.goatcounterCode) {
    var gc = document.createElement("script");
    gc.async = true;
    gc.src = "https://gc.zgo.at/count.js";
    gc.setAttribute("data-goatcounter", "https://" + S.goatcounterCode + ".goatcounter.com/count");
    document.head.appendChild(gc);
  }
  function track(name) {
    try {
      if (window.goatcounter && window.goatcounter.count) {
        window.goatcounter.count({ path: "click/" + name, title: name, event: true });
      }
    } catch (e) {}
  }

  // ---------- Helpers ----------
  var ICONS = {
    camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8" fill="currentColor"/>',
    facebook: '<path d="M14 21v-7h2.5l.5-3H14V9.2c0-.9.3-1.5 1.6-1.5H17V5.1A20 20 0 0 0 14.8 5C12.6 5 11 6.3 11 8.8V11H8.5v3H11v7"/>',
    venmo: '<path d="M6 5h4l2 10 4.5-10H20l-6.5 14h-4z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    gift: '<rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8S10.5 4 8 4a2 2 0 0 0 0 4M12 8s1.5-4 4-4a2 2 0 0 1 0 4"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    cake: '<path d="M4 21h16M5 21v-7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v7M5 16c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0M12 12V8M12 5.5a1.2 1.2 0 0 1-1.2-1.2C10.8 3.4 12 2 12 2s1.2 1.4 1.2 2.3A1.2 1.2 0 0 1 12 5.5z"/>',
    arrow: '<path d="M7 17 17 7M9 7h8v8"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || ICONS.arrow) + "</svg>";
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-"); }
  function $(id) { return document.getElementById(id); }
  function buzz() { try { if (navigator.vibrate) navigator.vibrate(8); } catch (e) {} }

  var toastTimer;
  function toast(msg) {
    var t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function copy(text, msg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); toast(msg); } catch (e) { toast("Couldn't copy, long-press the link instead"); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { toast(msg); }, fallback);
    } else { fallback(); }
  }

  // ---------- Dynamic background ----------
  var aurora = document.querySelector(".aurora");
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. Colors follow the time of day in Oceanport (NJ time, not the viewer's)
  var PALETTES = {
    dawn:  ["#ff8a5b", "#ff4d8d", "#ffc857", "#8b5cf6"],  // 5am to 9am
    day:   ["#3b82f6", "#22d3ee", "#a855f7", "#34d399"],  // 9am to 5pm
    dusk:  ["#ff6b3d", "#c026d3", "#f43f5e", "#6366f1"],  // 5pm to 8pm
    night: ["#4f7cff", "#b14dff", "#ff4d8d", "#1e3a8a"]   // 8pm to 5am
  };
  function njHour() {
    try { return parseInt(new Date().toLocaleString("en-US", { hour: "numeric", hour12: false, timeZone: "America/New_York" }), 10) % 24; }
    catch (e) { return new Date().getHours(); }
  }
  function applyPalette() {
    var h = njHour();
    var p = h >= 5 && h < 9 ? PALETTES.dawn : h >= 9 && h < 17 ? PALETTES.day : h >= 17 && h < 20 ? PALETTES.dusk : PALETTES.night;
    p.forEach(function (c, i) { aurora.style.setProperty("--a" + (i + 1), c); });
  }
  applyPalette();
  var paletteTimer = setInterval(applyPalette, 60000);

  // Battery saver: freeze every animation and timer while the tab is hidden
  document.addEventListener("visibilitychange", function () {
    var hidden = document.hidden;
    document.documentElement.classList.toggle("paused", hidden);
    clearInterval(paletteTimer);
    if (!hidden) { applyPalette(); paletteTimer = setInterval(applyPalette, 60000); }
  });

  if (!reduce) {
    // 2. Layers move at different speeds as you scroll (parallax)
    var ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        var max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
        aurora.style.setProperty("--sy", (scrollY / max).toFixed(3));
        ticking = false;
      });
    }
    addEventListener("scroll", onScroll, { passive: true });

    // 3. Glows lean toward your finger or mouse
    function lean(x, y) {
      aurora.style.setProperty("--mx", ((x / innerWidth) * 2 - 1).toFixed(3));
      aurora.style.setProperty("--my", ((y / innerHeight) * 2 - 1).toFixed(3));
    }
    addEventListener("pointermove", function (e) { lean(e.clientX, e.clientY); }, { passive: true });
    addEventListener("touchstart", function (e) { var t = e.touches[0]; if (t) lean(t.clientX, t.clientY); }, { passive: true });

    // 4. Tilting the phone shifts the glows (Android; iPhones need a permission prompt, so they skip this)
    addEventListener("deviceorientation", function (e) {
      if (e.gamma == null) return;
      aurora.style.setProperty("--mx", Math.max(-1, Math.min(1, e.gamma / 30)).toFixed(3));
      aurora.style.setProperty("--my", Math.max(-1, Math.min(1, (e.beta - 45) / 30)).toFixed(3));
    }, { passive: true });

    // 5. A quick color burst on every tap
    document.addEventListener("click", function (e) {
      if (!e.target.closest("a, button")) return;
      aurora.classList.add("pulse");
      setTimeout(function () { aurora.classList.remove("pulse"); }, 350);
    });
  }

  // ---------- Hero ----------
  $("name").textContent = S.name || "";
  $("tagline").textContent = S.tagline || "";
  if (!S.tagline) $("tagline").remove();


  // ---------- Work ----------
  var W = S.work || {};
  $("workTitle").textContent = W.title || "";
  $("workOrg").textContent = W.org || "";
  var card = $("workCard");
  if (W.logo) {
    var wl = $("workLogo");
    wl.onload = function () { wl.hidden = false; };
    wl.onerror = function () { wl.remove(); };
    wl.alt = W.org || "";
    wl.src = W.logo;
  }
  if (W.website) {
    card.href = W.website;
    card.addEventListener("click", function () { buzz(); track("work/website"); });
  } else {
    card.removeAttribute("href");
    $("workCta").remove();
  }
  var A = W.address || {};
  var addrLine = [A.street, A.city, A.state, A.zip].filter(Boolean).join(", ");

  // Phone, email, support and address details live only in the saved contact below.
  var SP = W.support || {};

  // ---------- Save contact (vCard built from config) ----------
  // The photo is prepared ahead of time so the download starts instantly on tap.
  var photoB64 = "";
  function loadPhoto(src, fallback) {
    var img = new Image();
    img.onload = function () {
      try {
        var size = 320, c = document.createElement("canvas");
        c.width = c.height = size;
        var side = Math.min(img.naturalWidth, img.naturalHeight);
        var sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
        c.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, size, size);
        photoB64 = c.toDataURL("image/jpeg", 0.85).split(",")[1] || "";
      } catch (e) {}
    };
    img.onerror = function () { if (fallback) loadPhoto(fallback); };
    img.src = src;
  }
  var warm = function () { loadPhoto(S.contactPhoto || "images/avatar.jpg", "images/avatar.jpg"); };
  if ("requestIdleCallback" in window) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);

  function vEsc(v) { return String(v).replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\;"); }
  function fold(line) {  // vCard lines must wrap at 75 characters
    if (line.length <= 75) return line;
    var out = line.slice(0, 75), rest = line.slice(75);
    while (rest.length) { out += "\r\n " + rest.slice(0, 74); rest = rest.slice(74); }
    return out;
  }

  $("contactBtn").addEventListener("click", function () {
    buzz(); track("save-contact");
    var parts = (S.name || "").split(" ");
    var last = parts.length > 1 ? parts.pop() : "";
    var first = parts.join(" ");
    var L = ["BEGIN:VCARD", "VERSION:3.0", "N:" + vEsc(last) + ";" + vEsc(first) + ";;;", "FN:" + vEsc(S.name)];
    if (W.org) L.push("ORG:" + vEsc(W.org));
    if (W.title) L.push("TITLE:" + vEsc(W.title));
    if (W.mobile) L.push("TEL;TYPE=CELL,VOICE,pref:" + W.mobile);
    if (W.phone) L.push("TEL;TYPE=WORK,VOICE:" + W.phone);
    if (SP.phone) { L.push("item1.TEL:" + SP.phone); L.push("item1.X-ABLabel:STF Support"); }
    if (W.email) L.push("EMAIL;TYPE=INTERNET,WORK,pref:" + W.email);
    if (SP.email) { L.push("item2.EMAIL;TYPE=INTERNET:" + SP.email); L.push("item2.X-ABLabel:STF Support"); }
    if (addrLine) L.push("ADR;TYPE=WORK:;;" + vEsc(A.street || "") + ";" + vEsc(A.city || "") + ";" + vEsc(A.state || "") + ";" + vEsc(A.zip || "") + ";" + vEsc(A.country || ""));
    if (W.website) L.push("URL;TYPE=WORK:" + W.website);
    if (W.linkedin) { L.push("item3.URL:" + W.linkedin); L.push("item3.X-ABLabel:LinkedIn"); L.push("X-SOCIALPROFILE;TYPE=linkedin:" + W.linkedin); }
    L.push("item4.URL:" + location.href.split("#")[0]); L.push("item4.X-ABLabel:Links page");
    if (photoB64) L.push("PHOTO;ENCODING=b;TYPE=JPEG:" + photoB64);
    L.push("END:VCARD");
    var blob = new Blob([L.map(fold).join("\r\n") + "\r\n"], { type: "text/vcard;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (S.name || "contact") + ".vcf";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  });


  // ---------- Family links ----------
  var fl = $("familyLinks");
  (S.familyLinks || []).forEach(function (l) {
    if (!l || !l.url) return;
    var a = document.createElement("a");
    a.className = "link reveal";
    a.href = l.url; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML =
      '<span class="link-icon' + (l.logo ? " has-logo" : "") + '">' +
        (l.logo ? '<img src="' + esc(l.logo) + '" alt="" onerror="this.parentNode.classList.remove(\'has-logo\');this.remove()">' : "") +
        icon(l.icon) + "</span>" +
      '<span class="link-text"><span class="link-label">' + esc(l.label) + "</span>" +
      (l.note ? '<span class="link-note">' + esc(l.note) + "</span>" : "") + "</span>" +
      '<span class="link-go">' + icon("arrow") + "</span>";
    a.addEventListener("click", function () { buzz(); track("family/" + slug(l.label)); });
    fl.appendChild(a);
  });
  if (!fl.children.length) fl.remove();

  // ---------- Kid tiles ----------
  var kidsEl = $("kids");

  // Birthday countdown, based on today's date in New Jersey
  function njToday() {
    try {
      var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date());
      var o = {}; p.forEach(function (x) { o[x.type] = +x.value; });
      return new Date(o.year, o.month - 1, o.day);
    } catch (e) { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  }
  function daysUntil(mmdd) {
    var m = /^(\d{1,2})-(\d{1,2})$/.exec(mmdd || ""); if (!m) return null;
    var t = njToday(), next = new Date(t.getFullYear(), +m[1] - 1, +m[2]);
    if (next < t) next = new Date(t.getFullYear() + 1, +m[1] - 1, +m[2]);
    return Math.round((next - t) / 86400000);
  }
  function badge(days) {
    if (days === null || days > 30) return "";
    var top = days === 0 ? "Happy" : "Birthday";
    var bottom = days === 0 ? "birthday!" : days === 1 ? "tomorrow" : "in " + days + " days";
    return '<span class="bday' + (days === 0 ? " today" : "") + '"><span class="bday-top">' + icon("cake") + top + "</span><span>" + bottom + "</span></span>";
  }
  (S.kids || []).forEach(function (k) {
    if (!k || !k.url) return;
    var id = slug(k.name);
    var tile = document.createElement("div");
    var bdays = daysUntil(k.birthday);
    tile.className = "kid reveal" + (bdays !== null && bdays <= 30 ? " has-bday" : "") + (bdays === 0 ? " is-bday" : "");
    tile.style.setProperty("--c1", k.color || "#4f7cff");
    tile.style.setProperty("--c2", k.color2 || k.color || "#b14dff");
    var face = "<span>" + esc(k.name.charAt(0)) + "</span>" +
      (k.photo ? '<img src="' + esc(k.photo) + '" alt="" onerror="this.remove()">' : "");
    tile.innerHTML =
      '<a class="kid-main" href="' + esc(k.url) + '" target="_blank" rel="noopener" aria-label="Send ' + esc(k.name) + ' a gift">' +
        '<span class="kid-face">' + face + "</span>" +
        '<span class="kid-name">' + esc(k.name) + "</span>" +
        '<span class="kid-give">' + icon("gift") + "Give</span>" +
        badge(bdays) +
      "</a>" +
      '<button class="kid-copy" type="button" aria-label="Copy ' + esc(k.name) + "'s gift link\">" + icon("copy") + "</button>";
    tile.querySelector(".kid-main").addEventListener("click", function () { buzz(); track("kids/" + id + "/give"); });
    tile.querySelector(".kid-copy").addEventListener("click", function () {
      buzz(); track("kids/" + id + "/copy");
      copy(k.url, k.name + "'s gift link copied");
    });
    kidsEl.appendChild(tile);
  });

  // ---------- Me (social tiles) ----------
  var me = $("meLinks");
  (S.meLinks || []).forEach(function (l) {
    if (!l || !l.url) return;
    var a = document.createElement("a");
    a.className = "social reveal s-" + (l.icon || "link");
    a.href = l.url; a.target = "_blank"; a.rel = "noopener";
    a.innerHTML =
      '<span class="social-icon">' + icon(l.icon) + "</span>" +
      '<span class="social-label">' + esc(l.label) + "</span>" +
      (l.note ? '<span class="social-note">' + esc(l.note) + "</span>" : "");
    a.addEventListener("click", function () { buzz(); track("me/" + slug(l.label)); });
    me.appendChild(a);
  });

  // Shrink a handle's text just enough to fit its tile on one line (never below 9.5px)
  function fitNotes() {
    Array.prototype.forEach.call(document.querySelectorAll(".social-note"), function (n) {
      var size = document.documentElement.classList.contains("sun") ? 12.5 : 11.5;
      n.style.fontSize = size + "px";
      while (n.scrollWidth > n.clientWidth + 0.5 && size > 9.5) { size -= 0.25; n.style.fontSize = size + "px"; }
    });
  }
  fitNotes();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNotes);
  addEventListener("resize", fitNotes);

  // ---------- Sun Mode (bright, high-contrast theme for direct sunlight) ----------
  var root = document.documentElement, sunBtn = $("sunToggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  function setSun(on, save) {
    root.classList.toggle("sun", on);
    sunBtn.setAttribute("aria-pressed", String(on));
    sunBtn.querySelector(".sun-label").textContent = on ? "Dark Mode" : "Sun Mode";
    sunBtn.setAttribute("aria-label", on ? "Switch back to dark mode" : "Sun Mode: easier to read in bright light");
    if (themeMeta) themeMeta.setAttribute("content", on ? "#f7f6f2" : "#0b0d14");
    if (save) { try { localStorage.setItem("sunMode", on ? "1" : "0"); } catch (e) {} }
    fitNotes();
  }
  setSun(root.classList.contains("sun"), false);
  sunBtn.addEventListener("click", function () {
    var on = !root.classList.contains("sun");
    buzz(); track("sun-mode/" + (on ? "on" : "off"));
    setSun(on, true);
  });

  // ---------- Reveal on scroll ----------
  // Items fade in quickly as they approach the screen; each batch gets a tiny stagger.
  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      var n = 0;
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.style.setProperty("--d", Math.min(n++, 10) * 35 + "ms");
          e.target.classList.add("in");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px 25% 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }
  document.documentElement.classList.add("ready");
})();
