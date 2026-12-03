// =====================================================================
//  EDIT THIS FILE to change anything on the page.
//  Anything left as "" (empty) is hidden automatically, so the page
//  never shows a broken button.
// =====================================================================

window.SITE = {
  name: "Dan Spengeman",
  tagline: "Client relations by day. Cars, tech and family the rest of the time.",

  // ---- Analytics (GoatCounter: free, no cookies, no banner needed) ----
  // 1. Sign up at https://www.goatcounter.com and pick a code, e.g. "danspengeman"
  // 2. Put that code below. Leave "" to turn analytics off.
  goatcounterCode: "danspengeman",

  // ---- Work ----
  work: {
    title: "Director of Client Relations",
    org: "STF Consulting",
    email: "",     // e.g. "dan@yourcompany.com"
    phone: "",     // e.g. "+17325551234"  (digits only, with country code)
    website: "https://www.stfconsulting.net",
    linkedin: "",  // e.g. "https://www.linkedin.com/in/yourname"
    logo: "images/stf-logo-white.png"   // white version made for the dark card
  },

  // ---- Family ----
  familyLinks: [
    {
      label: "Michelle Amy Photography",
      note: "Michelle's photography business",
      url: "https://linktr.ee/michelleamyphotography",
      icon: "camera",
      logo: "images/michelle-logo.png"   // shown instead of the camera icon once uploaded
    }
  ],

  // Oldest to youngest. If a photo file is missing, the tile shows the first letter instead.
  // "color" and "color2" make the gradient on each tile.
  kids: [
    { name: "Lillian",  url: "https://gifts.acorns.com/?code=EZGJ37", color: "#ff7a45", color2: "#e8336d", photo: "images/lillian.jpg" },
    { name: "Nolan",    url: "https://gifts.acorns.com/?code=JNY9WI", color: "#3b82f6", color2: "#22d3ee", photo: "images/nolan.jpg" },
    { name: "Maybelle", url: "https://gifts.acorns.com/?code=0O4ZBA", color: "#a855f7", color2: "#ec4899", photo: "images/maybelle.jpg" }
  ],

  // ---- Me ----
  meLinks: [
    { label: "Instagram", note: "@donthitthesubaru", url: "https://www.instagram.com/donthitthesubaru/", icon: "instagram" },
    { label: "Facebook",  note: "Dan Spengeman",     url: "https://www.facebook.com/danspengeman",       icon: "facebook" },
    { label: "Venmo",     note: "@Dan-Spengeman",    url: "https://www.venmo.com/u/Dan-Spengeman",       icon: "venmo" }
  ]
};
