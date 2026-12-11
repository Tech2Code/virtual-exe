# 360° Virtual Exhibition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A modern, beautiful 360° virtual exhibition site (walk between halls, click info hotspots) in plain HTML/CSS/JS, where all content lives in one editable file.

**Architecture:** Static site, no build step. Photo Sphere Viewer v5 (MIT, loaded from CDN) with the Virtual Tour + Markers plugins renders equirectangular panoramas; a single `content.js` describes halls, links between them and info hotspots. A custom UI (hall menu, info panel, intro screen) is plain CSS/JS around the viewer.

**Tech Stack:** HTML, CSS (CSS variables), vanilla ES modules, Photo Sphere Viewer 5.x via CDN (pin exact version), Node (only for the content-validation test, `node --test`).

**Spec:** User request (this conversation): reference style = nationalarchives.nic.in/digital-exhibition2.html (360° walkthrough); not a copy; modern look; simple so user can swap own videos/photos/text; React/Next only if plain HTML cannot do it (it can — not used). Site not yet published.

## Feasibility / requirements (answer to "ban sakti hai?")

Haan, bilkul ban sakti hai, plain HTML/CSS/JS se. Chahiye:
1. **360 photos** (equirectangular, 2:1 ratio, e.g. 4096×2048 JPG) — har hall/room ki ek. Phone ke Google Street View app / Insta360 / Ricoh Theta se ban jaati hain. Shuru mein free CC0 samples (polyhaven.com) use honge.
2. Normal **photos/videos/text** — hotspot click par panel mein dikhenge.
3. Publish ke liye koi bhi static host (Netlify / GitHub Pages / Vercel) — free. Local test: `npx serve` (file:// par textures CORS se fail hote hain).
4. Agar tumhare paas 360 **video** hai (video tour) — optional extra, Task 5 mein; baaki sab 360 photos par chalega.

## Global Constraints

- No React/Next, no bundler, no npm runtime dependencies; libraries via CDN with pinned versions.
- All editable content (titles, text, image/video paths, links, hotspot positions) lives ONLY in `content.js`; no content strings in `app.js`/`index.html`.
- Media in `media/` (`media/panos/`, `media/images/`, `media/videos/`); replacing a file with the same name must just work.
- Responsive (mobile ≥ 360px wide), keyboard operable, visible focus, alt text on images, `prefers-reduced-motion` respected.
- Own original visual design (not a copy of the reference site's look or assets).

## Review Focus

- Hall file missing/typo in `content.js` → show friendly error panel, not a blank screen (test: validator catches missing file).
- Link pointing to unknown hall id → caught by validator test.
- Very large panorama on a phone → use `defaultZoomLvl` + preload next halls; document 4096px max in README comment at top of `content.js`.
- Mobile: gyroscope/touch drag and a hall menu that is thumb-reachable (bottom sheet).
- Autoplay-blocked video/audio → no autoplay; user clicks play.

## File Structure

- `index.html` — shell: viewer container, intro overlay, hall menu, info panel, CDN tags.
- `style.css` — theme via CSS variables (colors/fonts at top), layout, mobile.
- `content.js` — the ONLY file user edits: `export const exhibition`.
- `app.js` — builds viewer from `content.js`, wires UI.
- `validate.js` — pure `validate(exhibition, fileExists)` returning list of error strings.
- `tests/validate.test.js` — `node --test`.
- `media/…` — panos/images/videos.
- `README-edit.txt` is NOT created (user asked for no extra docs); edit instructions go as a comment block at top of `content.js`.

---

### Task 1: Content schema + validator

**Files:**
- Create: `content.js`, `validate.js`, `tests/validate.test.js`, `media/panos/` (3 sample JPGs named `hall1.jpg`, `hall2.jpg`, `hall3.jpg`)

**Interfaces:**
- Produces: `content.js` exports `exhibition = { title: string, subtitle: string, intro: string, start: string, halls: Hall[] }`
  - `Hall = { id: string, name: string, pano: string, thumb?: string, yaw0?: number, links: {to: string, yaw: number, pitch: number, label?: string}[], spots: Spot[] }`
  - `Spot = { yaw: number, pitch: number, title: string, text: string, image?: string, video?: string }` (angles in degrees)
- Produces: `validate(exhibition: object, fileExists: (path: string) => boolean): string[]` in `validate.js` (empty array = valid)

- [ ] **Step 1: Write failing tests** in `tests/validate.test.js`: `valid content returns []`; `unknown start id is reported`; `link to unknown hall id is reported (message contains the hall id and bad id)`; `missing pano file is reported (message contains the path)`; `duplicate hall ids are reported`; `spot without title is reported`. Use `node:test` + `assert`, `fileExists = () => true/false`.
- [ ] **Step 2:** Run `node --test tests/` — Expected: FAIL (module not found).
- [ ] **Step 3:** Implement `validate(exhibition, fileExists)` in `validate.js` (ES module).
- [ ] **Step 4:** Write `content.js` with 3 sample halls linked in a chain (hall1↔hall2↔hall3), 2 spots per hall, plus the edit-instructions comment block (angles, 2:1 images, where files go). Add a 7th test: `real content.js passes validate with fs.existsSync` — Run `node --test tests/` — Expected: all PASS.
- [ ] **Step 5:** Commit `feat: content schema and validator`.

### Task 2: Viewer + hall navigation

**Files:**
- Create: `index.html`, `app.js`
- Modify: none

**Interfaces:**
- Consumes: `exhibition` from `content.js`, `validate` is NOT imported in browser (test-time only) — instead `app.js` shows an error panel if a pano fails to load.
- Produces: `app.js` default-initialises on DOMContentLoaded; exposes nothing global. DOM ids used by Task 3/4: `#viewer`, `#intro`, `#startBtn`, `#hallMenu`, `#infoPanel`.

- [ ] **Step 1:** `index.html`: pinned CDN `<link>`/`<script type="importmap">` for `@photo-sphere-viewer/core`, `virtual-tour-plugin`, `markers-plugin` (+ their CSS), containers listed above, `<script type="module" src="app.js">`.
- [ ] **Step 2:** `app.js`: map `exhibition.halls` → virtual-tour `nodes` (`panorama`, `name`, `links` with `position:{yaw,pitch}` converted via `deg` strings, `markers` from `spots`); `startNodeId = exhibition.start`; `renderMode: '3d'`, `preload: true`.
- [ ] **Step 3:** Run `npx serve .` and open it. Expected: halls load, clicking arrow links moves between halls, no console errors.
- [ ] **Step 4:** Commit `feat: 360 viewer with hall navigation`.

### Task 3: Info panel for hotspots

**Files:**
- Modify: `app.js`, `index.html`, `style.css` (create if absent)

**Interfaces:**
- Consumes: marker click event (`select-marker`) from markers plugin; `Spot` shape from Task 1.
- Produces: `openPanel(spot: Spot): void`, `closePanel(): void` inside `app.js`.

- [ ] **Step 1:** Implement `openPanel` rendering `title`, `text`, optional `<img alt=title>`, optional `<video controls preload="metadata">` (no autoplay) into `#infoPanel`; text inserted via `textContent` (no innerHTML from content).
- [ ] **Step 2:** `closePanel` on close button, `Esc`, and hall change; focus moves into panel on open and back to viewer on close.
- [ ] **Step 3:** Manual check in browser: both spots in a hall open/close, Esc works, tab order sane. Expected: pass.
- [ ] **Step 4:** Commit `feat: hotspot info panel`.

### Task 4: Modern design, intro screen, hall menu, mobile

**Files:**
- Modify: `style.css`, `index.html`, `app.js`

**Interfaces:**
- Consumes: `#intro`, `#startBtn`, `#hallMenu`, `exhibition.title/subtitle/intro`, `Hall.thumb ?? Hall.pano`.
- Produces: CSS variables at top of `style.css`: `--accent`, `--bg`, `--text`, `--font`.

- [ ] **Step 1:** Intro overlay (title, subtitle, intro text, "Enter exhibition" button) over blurred first pano; hidden on click, remembered per session.
- [ ] **Step 2:** Hall menu: thumbnail cards, current hall highlighted (not by colour alone — add label "You are here"); left rail ≥ 900px, bottom sheet < 900px with ≥ 44px targets.
- [ ] **Step 3:** Glassmorphism-style dark theme using the CSS variables, focus-visible outlines, `@media (prefers-reduced-motion)` disables transitions.
- [ ] **Step 4:** Check at 1440px and 390px widths (devtools). Expected: no overflow, menu reachable, panel scrolls on small screens.
- [ ] **Step 5:** Commit `feat: modern UI, intro and hall menu`.

### Task 5 (optional, only if user has 360 video): Video panorama hall

**Files:**
- Modify: `content.js` (add optional `Hall.video`), `app.js`, `tests/validate.test.js`

**Interfaces:**
- Produces: `Hall.video?: string`; when set, hall uses `@photo-sphere-viewer/equirectangular-video-adapter` + video plugin instead of `pano`; validator requires exactly one of `pano`/`video`.

- [ ] **Step 1:** Add failing test `hall with both pano and video is reported` and `hall with neither is reported`; run `node --test tests/` → FAIL.
- [ ] **Step 2:** Update `validate.js`; run tests → PASS.
- [ ] **Step 3:** Wire adapter in `app.js` behind `hall.video`; manual check with a sample 360 mp4 (click-to-play, no autoplay).
- [ ] **Step 4:** Commit `feat: optional 360 video halls`.

### Task 6: Publish-readiness

**Files:**
- Modify: `index.html` (meta title/description/og tags from content at build-free level: static tags edited by hand), `content.js` comment block

- [ ] **Step 1:** Run `node --test tests/` → all PASS; open site fully offline-of-dev-tools check: no 404s in Network tab.
- [ ] **Step 2:** Lighthouse (devtools) accessibility ≥ 90. Fix findings.
- [ ] **Step 3:** Commit `chore: publish readiness`. Deploy = drag the folder to Netlify Drop (user step, not automated).

## Self-review

- Coverage: 360 tour ✔ (T2), content swap in one file ✔ (T1), modern design ✔ (T4), simple/no React ✔ (constraints), video/photos ✔ (T3, T5).
- Types: `Hall`, `Spot`, `validate` signatures identical across tasks.
- Proportion: plan stays signature-level; no component bodies written out.
