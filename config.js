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
    email: "dspengeman@stfconsulting.net",
    phone: "+17327087013",              // office / desk (shown as the Call button)
    mobile: "+17325006709",             // saved contact only, not shown on the page
    personalEmail: "danspengeman@gmail.com", // saved contact only, not shown on the page
    website: "https://www.stfconsulting.net",
    linkedin: "https://www.linkedin.com/in/danspengeman/",
    address: { street: "68 Forman Street", city: "Fair Haven", state: "NJ", zip: "07704", country: "USA" },
    logo: "images/stf-logo-white.png",  // white version made for the dark card
    support: {
      phone: "+17328721911",
      email: "support@stfconsulting.net"
    }
  },

  // Photo used in the saved contact. Falls back to the profile photo if missing.
  contactPhoto: "images/dans.jpg",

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
