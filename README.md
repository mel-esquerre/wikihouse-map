# WikiHouse partner map (production)

## Current status and decisions

- **Live address (Cloudflare Worker `wikihouse-partner-map`):** https://wikihouse-partner-map.enquiries-946.workers.dev/ – deployed from `wikihouseproject/wikihouse-map`. A `map.wikihouse.cc` address isn't possible yet because wikihouse.cc's DNS isn't in this Cloudflare account (options: keep this address, host on Cloudflare Pages with a CNAME, or move the DNS).

- **Repository:** `wikihouse-map` on a personal GitHub account for now, previewed with GitHub Pages. Plan: join the WikiHouse GitHub organisation, turn Pages off, transfer the repository, then connect it to the WikiHouse Cloudflare account.
- **Why Cloudflare, not Webflow:** Webflow allows 50,000 characters of custom code across the whole site; the country shapes alone are about 395,000 characters. Webflow only holds a small embed snippet.
- **Colours:** dark forest green `#24432f` = Partners here; sage `#a9bfa6` = Looking for partners; the site's warm grey `#e2e3de` = everywhere else (no label).
- **Styling:** matched to wikihouse.cc: square frame, black pill buttons with →, light-grey tag pills, a thin rule above the panel, Inter as a stand-in font (the real font is still to be confirmed in Webflow). A selected country gets a slightly deeper fill and a hairline, not a heavy outline.
- **Region lines:** only in the United States, Canada, Australia and the United Kingdom (`settings.js → regions.countries`). Full names where they fit; otherwise standard short forms (TX, NSW, PE, N. Ireland), which appear for every region near full zoom.
- **Licence:** none yet; to be agreed with whoever manages WikiHouse's GitHub (WikiHouse repositories use MPL-2.0 or MIT where a licence is set).

The interactive map for the "Become a partner" page. It is hosted on Cloudflare and shown in Webflow through an iframe, because the map data is far bigger than Webflow's custom-code limit.

```
public/                  ← everything Cloudflare serves (this is the website)
  index.html             the map: tooltip, panel, zoom, regions, iframe sizing
  settings.js            ★ the only file non-developers edit
  data/countries.json    country shapes (≈395 KB, ≈140 KB compressed)
  data/regions/XXX.json  state/province lines + labels, loaded only on zoom
  _headers               caching rules for Cloudflare
webflow/embed-code.html  paste into a Webflow Code Embed element
COUNTRY-CODES.md         every country name/code the settings file accepts
wrangler.jsonc           Cloudflare Workers config
build/                   regenerates public/data (only to change the drawing)
```

The first load is about 420 KB, against 1.1 MB for the prototype. There is no build step and nothing to install to deploy.

---

## 1. Put it on Cloudflare

**Recommended: GitHub + Cloudflare, so edits deploy automatically**

1. The repository needs to live in the WikiHouse GitHub organisation (transfer it there if it's on a personal account, and turn off any GitHub Pages preview first).
2. In the Cloudflare dashboard, go to **Workers & Pages → Create** and import the GitHub repository. Cloudflare finds `wrangler.jsonc` and serves `public/` as a static site. You don't need a build command.
   *If you'd rather use Cloudflare **Pages**:* connect the same repository and leave the build command empty. Set the build output directory to `public`.
3. Add a custom domain that the team controls, e.g. `map.wikihouse.cc`, under the project's **Custom domains** settings. The free `*.workers.dev` / `*.pages.dev` address works in the meantime.

From then on, every change committed to the repository goes live in about a minute.

*No GitHub?* Pages also accepts a drag-and-drop upload of the `public` folder. You have to upload it again after every edit.

## 2. Add it to the Webflow page

1. On the partner page, keep the heading ("Where our partners are") and the intro text as normal Webflow text, so the team can edit them there.
2. Below them, add a **Code Embed** element. Paste in the contents of `webflow/embed-code.html`, and check `src` is the map's address (currently `https://wikihouse-partner-map.enquiries-946.workers.dev/`). The snippet is under 1,000 characters.
3. Publish. The frame sets its own height to match the map, including when the panel opens. Buttons open in the main page, not inside the frame.

> Check that the site's Webflow plan allows the Code Embed element. We haven't verified this.

Don't add a `sandbox` attribute to the iframe. If someone insists on one, it must include `allow-scripts allow-same-origin allow-top-navigation-by-user-activation`.

### Text that stays in Webflow (next to the map)

- **Plain-text line for accessibility and search engines.** The map itself is invisible to Google and gives screen readers very little, so put a sentence like this just under it, and keep it in sync with `settings.js`:
  *"WikiHouse partners are currently based in Australia, Germany, Hungary and the United Kingdom."*

## Partner list from the Webflow CMS (under the map)

The partner details (photo, name, city, roles, description) come from the **Partners CMS collection in Webflow**, not from this repository. The map and the list talk to each other:

- The full list shows by default, with an "All partners (12)" line and role pills (Manufacture, Install, …) above it. The script adds that line and the pills itself.
- Clicking a country with partners filters the list to that country ("9 partners in United Kingdom · Show all 12"); the role pills then filter within it. Clicking a country with no partners hides the list, since the map's panel does the talking. **Show all** resets the list and the map.
- The countries on the CMS list decide which countries are dark green. Add a partner in a new country in Webflow, and the map follows. `settings.js → partners` is only used if the list isn't on the page.

**Webflow set-up (once):**
1. Put the Partners Collection List directly under the map's Code Embed. Turn off pagination.
2. Add the class `wh-partner-list` to the Collection List Wrapper and `wh-partner` to the Collection Item. Inside each item, add `wh-partner-country` to the text bound to the partner's country (e.g. "UK", "Germany"), and `wh-partner-role` to each role pill.
3. After the list, add a black **Become a partner →** button (the site's button style) pointing to the Become a WikiHouse partner page, with the class `wh-partner-after`. It's hidden when a country with no partners is clicked, because the map's panel has its own button then.
4. Add a Code Embed after the list and paste in `webflow/partner-list-filter.html`.

Custom code only runs on the published site (or the staging `.webflow.io` address), not inside the Designer, so the Designer will show the full list.

## 3. Editing the map (for non-developers)

Open `public/settings.js` on GitHub, click the pencil icon, edit, then **Commit changes**. Every setting has a note beside it. In it you can:

| To… | Change… |
|---|---|
| add or rename a partner | the `partners` section: `["Name", "City"],` |
| mark a country as having partners (dark green) | add it to `partners` (and remove it from `growing`) |
| mark a country as one to grow in (sage) | add its name to `growing` |
| make a country grey | remove it from both lists |
| show or hide state/province lines in a country | `regions.countries` |
| change colours | `colours` (use hex like `"#24432f"`) |
| change any wording or button links | `text` and `links` |
| update the review date | `lastReviewed` |

**Check your edit:** open the map address with `?check` on the end, for example `https://map.wikihouse.cc/?check`. A yellow box lists any country name it didn't recognise, plus the current partner and growth lists. Visitors never see this box.

If an edit breaks the file (usually a missing comma or quote mark), the map shows a red message instead of wrong information. Undo the last change on GitHub and it comes back.

## 4. Matching the site's look

- **Colours:** set in `settings.js → colours`, matched to wikihouse.cc. Two alternative palettes (Plywood and Monochrome) are noted in the file. The background is `transparent`, so the Webflow section colour shows through.
- **Font:** Inter, the site's own font. If the font is from Google Fonts, put its CSS link in `font.stylesheet`. If the font was uploaded to Webflow, the frame can't reach it. Copy the font files into `public/fonts/`, add a small CSS file with `@font-face` rules, and point `font.stylesheet` to that CSS file.
- **Dark mode:** `theme: "light"` by default. Only switch to `"auto"` if the Webflow page also follows the device's dark mode. Otherwise the map could go dark on a light page.

## How it behaves

- **Three tones, set per country:** dark forest green (Partners here), sage (Looking for partners), warm grey (everywhere else, deliberately unlabelled: it's left out of the legend and hover text, and the panel explains it on click). Hovering shows the country and its status. Clicking or tapping opens the panel with that tone's next step and zooms in on the country.
- **French and Dutch territories outside Europe** are grey and are labelled "Overseas territories of France / the Netherlands".
- **Zoom:** you can zoom with the + / − / reset buttons or by clicking a country (up to 4×). The buttons go up to 8× (`zoom.max`), and Ctrl/⌘ + scroll also zooms. A plain scroll moves the page and shows a short "Ctrl + scroll to zoom" hint. Dragging pans the map once it's zoomed in, and the map can't be dragged off-screen. Pinch-zoom is disabled on phones.
- **Regions (visual only):** state, province and UK-nation lines appear only in the countries listed in `regions.countries` (currently the US, Canada, Australia and the UK). They load the first time someone zooms in. Names appear where they fit, otherwise a short form (TX, NSW, PE), and labels never overlap or sit under the zoom buttons. Phones can zoom further than desktops so labels still fit. Regions don't change colours, tiers or the panel.
- **Keyboard:** Tab moves between the partner and growth countries, and Enter opens the panel. The zoom buttons are reachable too. Grey countries aren't tab stops, because there are over 200 of them.
- **Phones:** while the map is zoomed out, swiping over it scrolls the page as normal. Once zoomed in, swiping over the map pans it; reset to scroll past again.

## Before launch – still to decide

- [x] **Growth (sage) list** agreed: Europe, Greenland, the US, Canada, Japan, New Zealand, Argentina, Chile and South Africa. Russia, Belarus and Turkey stay grey.
- [ ] **Recheck the partner list** against the live partners page. The current names came from the prototype.
- [x] **Links:** Become a partner → https://www.wikihouse.cc/become-a-partner; forum → https://community.wikihouse.cc/.
- [x] **Contact:** "contact us" in grey countries → https://www.wikihouse.cc/contact.
- [x] **Colours** matched to the site (Forest).
- [x] **Font:** Inter, confirmed.
- [ ] Who owns the Cloudflare account, the GitHub repository, the settings file and the "Last reviewed" date.
- [ ] Check how disputed borders are drawn. They follow Natural Earth's choices.
- [ ] Test on a real iPhone and Android phone inside the published Webflow page. It was tested in desktop and mobile Chrome (see below), but not on physical devices.

## Changing the drawing itself (developers only)

You only need this to change borders, simplification or how regions are grouped. You don't need it for colours, tiers or names.

```
cd build
npm install
npm run download   # Natural Earth data (public domain, no attribution needed)
npm run build      # writes ../public/data
```

Notes: projection `geoNaturalEarth1` fitted to 1200×620, with Antarctica removed. Natural Earth rings are reversed when `geoArea > 2π`. UK districts are merged into the four nations by `gu_a3`, and French, Italian and Spanish provinces into their regions, with English names (see `GROUP_BY` / `GROUP_NAME` in `build.mjs`). Shared borders are simplified as TopoJSON so neighbouring countries still meet exactly.

## What was tested

Tested in headless Chrome at desktop width (1100 px) and on an emulated phone (390 px, touch):

- hover, click and keyboard selection, and every panel type
- buttons, Ctrl+wheel zoom, plain wheel passing through to the page, drag-pan and its limits
- regions loading lazily, labels
- the `?check` report
- inside a cross-origin iframe: auto height, the page still scrolls over the map, and links open in the parent page

There were no console errors.
