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
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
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

  // ---------- Save my contact ----------
  // Private details come from the Cloudflare Worker only after Turnstile confirms a real person.
  // Nothing private is stored in this public code.
  var C = S.contact || {};
  // One photo per card; both are prepared ahead of time so switching and downloading are instant
  var photos = { work: "", personal: "" };
  function loadPhoto(which, src, fallback) {
    var img = new Image();
    img.onload = function () {
      try {
        var size = 320, c = document.createElement("canvas");
        c.width = c.height = size;
        var side = Math.min(img.naturalWidth, img.naturalHeight);
        var sx = (img.naturalWidth - side) / 2, sy = (img.naturalHeight - side) / 2;
        c.getContext("2d").drawImage(img, sx, sy, side, side, 0, 0, size, size);
        var url = c.toDataURL("image/jpeg", 0.85);
        photos[which] = url.split(",")[1] || "";
        $(which === "work" ? "sheetPhotoWork" : "sheetPhotoPersonal").src = url;
      } catch (e) {}
    };
    img.onerror = function () { if (fallback) loadPhoto(which, fallback); };
    img.src = src;
  }
  function photoFor(k) { return photos[k] || photos.work || ""; }
  var warm = function () {
    loadPhoto("work", S.contactPhoto || "images/avatar.jpg", "images/avatar.jpg");
    loadPhoto("personal", S.contactPhotoPersonal || S.contactPhoto || "images/avatar.jpg", S.contactPhoto || "images/avatar.jpg");
  };
  if ("requestIdleCallback" in window) requestIdleCallback(warm, { timeout: 3000 }); else setTimeout(warm, 1500);

  function vEsc(v) { return String(v).replace(/\\/g, "\\\\").replace(/,/g, "\\,").replace(/;/g, "\;"); }
  function fold(line) {  // vCard lines must wrap at 75 characters
    if (line.length <= 75) return line;
    var out = line.slice(0, 75), rest = line.slice(75);
    while (rest.length) { out += "\r\n " + rest.slice(0, 74); rest = rest.slice(74); }
    return out;
  }
  function fmtPhone(p) {
    var d = String(p).replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
    return d.length === 10 ? "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6) : p;
  }

  var kind = "work";   // which card the visitor picked: "work" or "personal"
  var sheet = $("contactSheet"), contact = null, tsWidget = null, tsLoading = false, lastFocus = null;
  $("sheetTitle").textContent = S.name || "";
  function setSub() {
    $("sheetSub").textContent = kind === "work" ? [W.title, W.org].filter(Boolean).join(" \u00b7 ") : "Personal contact";
  }
  setSub();
  // Work / Personal picker
  Array.prototype.forEach.call(document.querySelectorAll("#sheetSeg .seg-btn"), function (b) {
    b.addEventListener("click", function () {
      var next = b.getAttribute("data-kind");
      if (next === kind) return;
      kind = next;
      $("sheetSeg").setAttribute("data-active", kind);
      Array.prototype.forEach.call(document.querySelectorAll("#sheetSeg .seg-btn"), function (x) {
        x.setAttribute("aria-selected", String(x === b));
      });
      buzz(); track("save-contact/pick-" + kind);
      $("sheetPhotoWork").classList.toggle("on", kind === "work");
      $("sheetPhotoPersonal").classList.toggle("on", kind === "personal");
      swapRows();
    });
  });

  function showState(which) {
    $("sheetChecking").hidden = which !== "checking";
    $("sheetError").hidden = which !== "error";
    $("sheetRows").hidden = which !== "rows";
    $("sheetSave").disabled = which !== "rows";
  }
  function fail(msg) { $("sheetErrorText").textContent = msg; showState("error"); }

  function openSheet() {
    lastFocus = document.activeElement;
    sheet.hidden = false;
    requestAnimationFrame(function () { sheet.classList.add("open"); });
    document.body.style.overflow = "hidden";
    if (contact) { renderRows(); showState("rows"); return; }
    if (!C.turnstileSiteKey || !C.api) { fail("The contact card isn't set up yet. Please check back soon."); return; }
    showState("checking");
    runCheck();
  }
  function closeSheet() {
    sheet.classList.remove("open");
    document.body.style.overflow = "";
    setTimeout(function () { sheet.hidden = true; }, 250);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  Array.prototype.forEach.call(sheet.querySelectorAll("[data-close]"), function (el) { el.addEventListener("click", closeSheet); });
  addEventListener("keydown", function (e) { if (e.key === "Escape" && !sheet.hidden) closeSheet(); });
  $("sheetRetry").addEventListener("click", function () { showState("checking"); runCheck(); });

  // Load Cloudflare Turnstile only when someone taps the button
  function withTurnstile(cb) {
    if (window.turnstile) return cb();
    if (tsLoading) { var t = setInterval(function () { if (window.turnstile) { clearInterval(t); cb(); } }, 100); return; }
    tsLoading = true;
    var sc = document.createElement("script");
    sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    sc.async = true;
    sc.onload = function () { cb(); };
    sc.onerror = function () { tsLoading = false; fail("Couldn't reach the verification service. Check your connection and try again."); };
    document.head.appendChild(sc);
  }
  function runCheck() {
    withTurnstile(function () {
      try {
        if (tsWidget !== null) { window.turnstile.reset(tsWidget); return; }
        tsWidget = window.turnstile.render("#turnstileBox", {
          sitekey: C.turnstileSiteKey,
          appearance: "interaction-only",   // invisible unless Cloudflare needs a tap
          theme: document.documentElement.classList.contains("sun") ? "light" : "dark",
          callback: fetchContact,
          "error-callback": function () { fail("Verification didn't work. Please try again."); },
          "expired-callback": function () { if (!contact) runCheck(); }
        });
      } catch (e) { fail("Verification didn't load. Please try again."); }
    });
  }
  function fetchContact(token) {
    fetch(C.api, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: token })
    }).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (data) {
      data = data || {};
      contact = data.work || data.personal ? data : { work: data, personal: { mobile: data.mobile } };
      renderRows(); showState("rows");
      track("save-contact/verified");
    }).catch(function () {
      fail("Couldn't load the contact details. Please try again.");
      if (tsWidget !== null) try { window.turnstile.reset(tsWidget); } catch (e) {}
    });
  }

  function socialLink(label) { return (S.meLinks || []).filter(function (x) { return x.label === label; })[0] || {}; }
  function social(label) { return socialLink(label).url || ""; }
  function rowsList() {
    var out = [], clean = function (u) { return u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, ""); };
    if (kind === "personal") {
      var pc = (contact && contact.personal) || {};
      if (pc.mobile) out.push(["phone", "Mobile", fmtPhone(pc.mobile)]);
      if (pc.email) out.push(["mail", "Email", pc.email]);
      var ha = pc.address || {};
      var home = [ha.street, [[ha.city, ha.state].filter(Boolean).join(", "), ha.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
      if (home) out.push(["pin", "Home", home]);
      if (social("Instagram")) out.push(["instagram", "Instagram", socialLink("Instagram").note || clean(social("Instagram"))]);
      if (social("Facebook")) out.push(["facebook", "Facebook", clean(social("Facebook"))]);
      if (photoFor("personal")) out.push(["user", "Photo", "Included"]);
      return out;
    }
    var c = (contact && contact.work) || {}, sp = c.support || {}, ad = c.address || {};
    if (c.phone) out.push(["phone", "Work", fmtPhone(c.phone)]);
    if (c.email) out.push(["mail", "Email", c.email]);
    if (sp.phone) out.push(["phone", "STF Support", fmtPhone(sp.phone)]);
    if (sp.email) out.push(["mail", "STF Support", sp.email]);
    var addr = [ad.street, [[ad.city, ad.state].filter(Boolean).join(", "), ad.zip].filter(Boolean).join(" ")].filter(Boolean).join(", ");
    if (addr) out.push(["pin", "Office", addr]);
    if (W.website) out.push(["globe", "Website", clean(W.website)]);
    if (W.linkedin) out.push(["linkedin", "LinkedIn", clean(W.linkedin)]);
    if (photoFor("work")) out.push(["user", "Photo", "Included"]);
    return out;
  }
  // Switching cards: the details fade and slide out, the list smoothly grows or shrinks
  // to the new card's size, then the new details fade and slide in.
  var swapTimer, settleTimer;
  function swapRows() {
    var rows = $("sheetRows"), sub = $("sheetSub");
    var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    clearTimeout(swapTimer); clearTimeout(settleTimer);
    if (reduce || rows.hidden) { setSub(); if (contact) renderRows(); return; }
    rows.style.setProperty("--dir", kind === "personal" ? 1 : -1);
    var startH = rows.offsetHeight;
    rows.style.height = startH + "px";
    rows.classList.add("swap-out"); sub.classList.add("swap-out");
    swapTimer = setTimeout(function () {
      setSub();
      if (contact) renderRows();
      // Measure the new list, then animate the height from old to new
      rows.style.height = "auto";
      var endH = rows.offsetHeight;
      rows.style.height = startH + "px";
      rows.classList.remove("swap-out"); sub.classList.remove("swap-out");
      rows.classList.add("swap-in"); sub.classList.add("swap-in");
      void rows.offsetWidth;
      rows.style.height = endH + "px";
      rows.classList.remove("swap-in"); sub.classList.remove("swap-in");
      settleTimer = setTimeout(function () { rows.style.height = ""; }, 620);
    }, 260);
  }
  function renderRows() {
    $("sheetRows").innerHTML = rowsList().map(function (r) {
      return '<li><span class="row-icon">' + icon(r[0]) + '</span><span class="row-text"><span class="row-label">' +
        esc(r[1]) + '</span><span class="row-value">' + esc(r[2]) + "</span></span></li>";
    }).join("");
  }

  function downloadVcf() {
    var parts = (S.name || "").split(" ");
    var last = parts.length > 1 ? parts.pop() : "";
    var first = parts.join(" ");
    var L = ["BEGIN:VCARD", "VERSION:3.0", "N:" + vEsc(last) + ";" + vEsc(first) + ";;;", "FN:" + vEsc(S.name)];
    if (kind === "personal") {
      var pc = (contact && contact.personal) || {};
      if (pc.mobile) L.push("TEL;TYPE=CELL,VOICE,pref:" + pc.mobile);
      if (pc.email) L.push("EMAIL;TYPE=INTERNET,HOME,pref:" + pc.email);
      var pa = pc.address || {};
      if (pa.street || pa.city) L.push("ADR;TYPE=HOME:;;" + vEsc(pa.street || "") + ";" + vEsc(pa.city || "") + ";" + vEsc(pa.state || "") + ";" + vEsc(pa.zip || "") + ";" + vEsc(pa.country || ""));
      var ig = social("Instagram"), fb = social("Facebook");
      if (ig) { L.push("item1.URL:" + ig); L.push("item1.X-ABLabel:Instagram"); L.push("X-SOCIALPROFILE;TYPE=instagram:" + ig); }
      if (fb) { L.push("item2.URL:" + fb); L.push("item2.X-ABLabel:Facebook"); L.push("X-SOCIALPROFILE;TYPE=facebook:" + fb); }
    } else {
      var c = (contact && contact.work) || {}, sp = c.support || {}, ad = c.address || {};
      if (W.org) L.push("ORG:" + vEsc(W.org));
      if (W.title) L.push("TITLE:" + vEsc(W.title));
      if (c.phone) L.push("TEL;TYPE=WORK,VOICE,pref:" + c.phone);
      if (sp.phone) { L.push("item1.TEL:" + sp.phone); L.push("item1.X-ABLabel:STF Support"); }
      if (c.email) L.push("EMAIL;TYPE=INTERNET,WORK,pref:" + c.email);
      if (sp.email) { L.push("item2.EMAIL;TYPE=INTERNET:" + sp.email); L.push("item2.X-ABLabel:STF Support"); }
      if (ad.street || ad.city) L.push("ADR;TYPE=WORK:;;" + vEsc(ad.street || "") + ";" + vEsc(ad.city || "") + ";" + vEsc(ad.state || "") + ";" + vEsc(ad.zip || "") + ";" + vEsc(ad.country || ""));
      if (W.website) L.push("URL;TYPE=WORK:" + W.website);
      if (W.linkedin) { L.push("item3.URL:" + W.linkedin); L.push("item3.X-ABLabel:LinkedIn"); L.push("X-SOCIALPROFILE;TYPE=linkedin:" + W.linkedin); }
    }
    L.push("item4.URL:" + location.href.split("#")[0]); L.push("item4.X-ABLabel:Links page");
    var pb = photoFor(kind);
    if (pb) L.push("PHOTO;ENCODING=b;TYPE=JPEG:" + pb);
    L.push("END:VCARD");
    var blob = new Blob([L.map(fold).join("\r\n") + "\r\n"], { type: "text/vcard;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (S.name || "contact") + (kind === "personal" ? "" : " (STF)") + ".vcf";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  $("contactBtn").addEventListener("click", function () { buzz(); track("save-contact"); openSheet(); });
  $("sheetSave").addEventListener("click", function () {
    buzz(); track("save-contact/download-" + kind);
    downloadVcf();
    closeSheet();
    toast("Contact downloaded");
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
