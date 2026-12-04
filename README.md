# Dan Spengeman: links page

A fast, self-hosted replacement for Linktree. Plain HTML, CSS and JavaScript with no build step.

## Editing

Everything on the page lives in **`config.js`**. Change a label, add a link or fill in your work email there. Any field left as `""` is hidden automatically.

### Images

Upload these into the `images` folder with these exact names (all lowercase). Any that are missing fall back to initials or icons.

| File | What it is | Tips |
|---|---|---|
| `images/avatar.jpg` | Dan's profile photo | Square, about 600 x 600 |
| `images/dans.jpg` | Photo saved with the contact card | Square works best; falls back to avatar.jpg |
| `images/stf-logo.png` | STF Consulting logo (original) | Wide logo, transparent background |
| `images/stf-logo-white.png` | White version used on the dark work card | Made from the original |
| `images/michelle-logo.png` | Michelle Amy Photography logo | Square-ish, transparent background |
| `images/lillian.jpg` | Lillian | Square, face centered, about 400 x 400 |
| `images/nolan.jpg` | Nolan | Same |
| `images/maybelle.jpg` | Maybelle | Same |

## Live address

The page lives at **https://spengeman.com/linktree/**. A Cloudflare Worker named `linktree` (route `spengeman.com/linktree*`) serves the GitHub Pages copy at that address, so everything is still edited here in GitHub.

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
   - `click/save-contact`

Set `goatcounterCode: ""` to switch analytics off.

## Good to know

- **Birthday badges:** each kid's `birthday` in `config.js` is `"MM-DD"`. A badge appears on their tile 30 days before ("Birthday in 20 days") and says "Happy birthday!" on the day, using New Jersey time.
- **Offline saving (`sw.js`):** phones save the page so repeat visits open instantly. The page always checks for updates first, so edits show up on the next visit. If something ever looks stuck, change `VERSION` in `sw.js` (e.g. `links-v2`) and every phone drops its saved copy.
- **Not found page (`404.html`):** uses `/linktree/` paths, which match both GitHub and spengeman.com/linktree.
- **Icons:** `favicon.*` is the DS monogram for browser tabs; `apple-touch-icon.png` and `icon-*.png` use your photo for home screens.
