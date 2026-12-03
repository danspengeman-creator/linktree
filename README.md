# Dan Spengeman: links page

A fast, self-hosted replacement for Linktree. Plain HTML, CSS and JavaScript with no build step.

## Editing

Everything on the page lives in **`config.js`**. Change a label, add a link or fill in your work email there. Any field left as `""` is hidden automatically.

- **Profile photo:** add a square image named `avatar.jpg` to the repo. Until then the page shows "DS" initials.
- **Kid photos:** add images (e.g. `lillian.jpg`) and set `photo: "lillian.jpg"` on that kid in `config.js`.

## Publishing on GitHub Pages

1. Repo **Settings > Pages**
2. Source: **Deploy from a branch**, branch **main**, folder **/ (root)**
3. The site goes live at `https://danspengeman-creator.github.io/linktree/`

### Custom domain (optional)

1. In **Settings > Pages > Custom domain**, enter your domain (e.g. `danspengeman.com`)
2. At your registrar, add the DNS records GitHub shows you
3. Tick **Enforce HTTPS**
4. Update `og:url` in `index.html` to the new address

## Analytics (GoatCounter)

Free, privacy friendly and cookie free, so no consent banner is needed.

1. Sign up at [goatcounter.com](https://www.goatcounter.com) using the code `danspengeman` (or change `goatcounterCode` in `config.js` to whatever code you pick)
2. That's it. The dashboard shows page views plus every button click, for example:
   - `click/me/instagram`
   - `click/family/michelle-amy-photography`
   - `click/work/website`
   - `click/kids/nolan/give`, `click/kids/nolan/copy`
   - `click/save-contact`, `click/share-page`

Set `goatcounterCode: ""` to switch analytics off.
