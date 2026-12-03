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
    instagram: '<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".6" fill="currentColor"/>',
    facebook: '<path d="M14 21v-7h2.5l.5-3H14V9.2c0-.9.3-1.5 1.6-1.5H17V5.1A20 20 0 0 0 14.8 5C12.6 5 11 6.3 11 8.8V11H8.5v3H11v7"/>',
    venmo: '<path d="M6 5h4l2 10 4.5-10H20l-6.5 14h-4z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    linkedin: '<rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.1M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/>',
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

  function linkCard(l, section) {
    var a = document.createElement("a");
    a.className = "link";
    a.href = l.url;
    a.target = "_blank";
    a.rel = "noopener";
    a.innerHTML =
      '<span class="link-icon">' + icon(l.icon) + "</span>" +
      '<span class="link-text"><span class="link-label">' + esc(l.label) + "</span>" +
      (l.note ? '<span class="link-note">' + esc(l.note) + "</span>" : "") + "</span>" +
      '<span class="link-go">' + icon("arrow") + "</span>";
    a.addEventListener("click", function () { track(section + "/" + slug(l.label)); });
    return a;
  }
  function renderLinks(id, list, section) {
    var el = $(id);
    (list || []).forEach(function (l) { if (l && l.url) el.appendChild(linkCard(l, section)); });
    if (!el.children.length) el.remove();
  }

  // ---------- Hero ----------
  $("tagline").textContent = S.tagline || "";
  if (!S.tagline) $("tagline").remove();

  $("shareBtn").addEventListener("click", function () {
    track("share-page");
    var url = location.href.split("#")[0];
    if (navigator.share) {
      navigator.share({ title: S.name, url: url }).catch(function () {});
    } else {
      copy(url, "Page link copied");
    }
  });

  // ---------- Work ----------
  var W = S.work || {};
  $("workTitle").textContent = W.title || "";
  $("workOrg").textContent = W.org || "";
  var wa = $("workActions");
  function workBtn(href, ic, label, ev) {
    var a = document.createElement("a");
    a.className = "icon-btn";
    a.href = href;
    a.setAttribute("aria-label", label);
    a.title = label;
    if (/^https?:/.test(href)) { a.target = "_blank"; a.rel = "noopener"; }
    a.innerHTML = icon(ic);
    a.addEventListener("click", function () { track("work/" + ev); });
    wa.appendChild(a);
  }
  if (W.email) workBtn("mailto:" + W.email, "mail", "Email " + W.email, "email");
  if (W.phone) workBtn("tel:" + W.phone, "phone", "Call " + W.phone, "call");
  if (W.website) workBtn(W.website, "globe", W.org + " website", "website");
  if (W.linkedin) workBtn(W.linkedin, "linkedin", "LinkedIn", "linkedin");
  if (!wa.children.length) wa.remove();
  renderLinks("workLinks", S.workLinks, "work");

  // ---------- Save contact (vCard built from config) ----------
  $("contactBtn").addEventListener("click", function () {
    track("save-contact");
    var parts = (S.name || "").split(" ");
    var last = parts.length > 1 ? parts.pop() : "";
    var first = parts.join(" ");
    var lines = [
      "BEGIN:VCARD", "VERSION:3.0",
      "N:" + last + ";" + first + ";;;",
      "FN:" + S.name
    ];
    if (W.org) lines.push("ORG:" + W.org);
    if (W.title) lines.push("TITLE:" + W.title);
    if (W.email) lines.push("EMAIL;TYPE=WORK:" + W.email);
    if (W.phone) lines.push("TEL;TYPE=WORK,VOICE:" + W.phone);
    if (W.website) lines.push("URL:" + W.website);
    lines.push("URL:" + location.href.split("#")[0]);
    lines.push("END:VCARD");
    var blob = new Blob([lines.join("\r\n")], { type: "text/vcard" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = (S.name || "contact") + ".vcf";
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  });

  // ---------- Family ----------
  renderLinks("familyLinks", S.familyLinks, "family");

  var kidsEl = $("kids");
  (S.kids || []).forEach(function (k) {
    if (!k || !k.url) return;
    var id = slug(k.name);
    var card = document.createElement("article");
    card.className = "kid";
    card.style.setProperty("--kid", k.color || "#1f4fd1");
    var face = k.photo
      ? '<img src="' + esc(k.photo) + '" alt="' + esc(k.name) + '">'
      : "<span>" + esc(k.name.charAt(0)) + "</span>";
    card.innerHTML =
      '<div class="kid-top">' +
        '<div class="kid-face">' + face + "</div>" +
        '<div><p class="kid-name">' + esc(k.name) + "</p>" +
        (k.note ? '<p class="kid-note">' + esc(k.note) + "</p>" : "") + "</div>" +
      "</div>" +
      '<div class="kid-actions">' +
        '<a class="btn primary" href="' + esc(k.url) + '" target="_blank" rel="noopener" data-act="give">Give a gift</a>' +
        '<button class="btn" type="button" data-act="copy">Copy link</button>' +
        '<button class="btn" type="button" data-act="qr" aria-expanded="false">QR</button>' +
      "</div>" +
      '<div class="kid-qr" hidden></div>';

    card.querySelector('[data-act="give"]').addEventListener("click", function () { track("kids/" + id + "/give"); });
    card.querySelector('[data-act="copy"]').addEventListener("click", function () {
      track("kids/" + id + "/copy");
      copy(k.url, k.name + "'s gift link copied");
    });
    var qrBtn = card.querySelector('[data-act="qr"]');
    var qrBox = card.querySelector(".kid-qr");
    qrBtn.addEventListener("click", function () {
      var open = qrBox.hasAttribute("hidden");
      if (open && !qrBox.innerHTML && window.qrcode) {
        var q = window.qrcode(0, "M");
        q.addData(k.url);
        q.make();
        qrBox.innerHTML = q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) +
          "<p>Scan with a phone camera to open " + esc(k.name) + "'s gift page</p>";
      }
      if (open) { qrBox.removeAttribute("hidden"); track("kids/" + id + "/qr"); }
      else { qrBox.setAttribute("hidden", ""); }
      qrBtn.setAttribute("aria-expanded", String(open));
    });
    kidsEl.appendChild(card);
  });

  // ---------- Me ----------
  renderLinks("meLinks", S.meLinks, "me");
})();
