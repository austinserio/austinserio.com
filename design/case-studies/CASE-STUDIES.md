# Case studies: build spec

> Writing or building a new study? Start with `PLAYBOOK.md` in this folder: the process, story rules and lessons from the Discovery rework.

Adds case studies to the walk. A project with several studies (ShockTalk) gets a **picker**, then the **viewer**. A project with one study links straight to its viewer.

- Design canvas, **Case studies** page, top row "Final ·": https://claude.ai/artifact/9ph9iSVb4En41NHJJ3jReb#page-case-studies
- Source boards (markup, styles and behaviour) are in `boards/`. Screenshots are in `renders/`; read them in number order.
- All copy is placeholder in [brackets]. Austin is writing it next, so build from `caseStudies.example.ts` and keep every string in data.
- Same rules as the walk: text sits on the sky with a scrim; no cards or panels; glass only for overlays; white starlight; one accent per project (ShockTalk is gold).

## Routes

| Route | What |
| --- | --- |
| `/work/[project]` | Picker. Only for projects with more than one study. |
| `/work/[project]/[study]` | Viewer. |

- In `ProjectBlock`, "Read the case study →" goes to `/work/[project]` when a project has more than one study, and straight to the study otherwise.
- Static export: generate both routes with `generateStaticParams` from the data.
- "Back to the walk" returns to the project's stop (`/#stop-1`), not the top.
- Every study opens with a back link above the title, on desktop and phones: "All <Project> studies" when the project has several, otherwise "Back to the walk" (Austin, Nov 28, 2026).

## The sky on these pages

- Same sky as the walk, **parked on the project's stop** (the ShockTalk camera) and **not walking**. Reuse `SkyCanvas` with a fixed stop and no scroll coupling. A still image is fine as a fallback.
- The sky stays fixed behind the page. A `#04060E` layer over it darkens as you read:
  - desktop opacity `0.2 → 0.62` over the first ~17% of the scroll;
  - phone opacity `0.3 → 0.68`.
- Desktop adds a soft left scrim behind the text column: `radial-gradient(ellipse 60% 75% at 18% 45%, rgba(4,6,14,.62), transparent 75%)`.
- A header scrim fades from the top (`rgba(4,6,14,.78) → 0` over 120px) so text can scroll under the header.

## Picker (`renders/01–03`, `06`)

**Desktop:**
- Layout:
  - "← Back to the walk" (mono label);
  - eyebrow "ShockTalk · Case studies" (gold);
  - title (`t-title`, 60px);
  - one intro line;
  - the study list.
- Each row is a link with three parts: a mono number (gold), then a title (Outfit 600, 30px) over a one-line summary, then a gold `→`. Rows have 1px dividers at `rgba(255,255,255,.14)`.
- **One device area on the right, sitting on the band.** Hovering or focusing a row makes it active:
  - the active row shows at full opacity with its arrow;
  - other rows dim to 0.5;
  - the device crossfades to that study's visual (opacity plus a 14px rise, 0.7s, ease-enter).
- **Visuals:** each study gets a tilted pair like the walk (back phone −8°, dimmed with `brightness(.5) saturate(.7)`; front phone +4°, offset 150px):
  - 01 Talking circles: talking circle screen in front, home screen behind;
  - 02 Finding a provider: home screen in front, events screen behind;
  - 03 The rebuild: a diagram for now (placeholder).
- **Below 1240px:** show only the front phone, upright.

**Phone:**
- Text only: no device, no arrows.
- Rows are 28px tall with dividers; the whole row is the tap target.

## Viewer, desktop (`renders/04-01 … 04-09`, `05`)

The sections in order:
1. **Overview.** Full height.
   - "← All [project] studies" as its own line (on desktop, keep it separate from the eyebrow);
   - eyebrow "ShockTalk · Case study 01 / 03" (gold);
   - title (`t-hero`, 72px);
   - one sentence (Outfit 300, 24px);
   - meta grid, 2 × 2 (Role · Timeline / Team · Tools), mono labels, with a 1px top rule;
   - the walk's phone pair on the right, over the band.
2. **Outcome.** A 1px rule, a mono "Outcome" label, and 3 stats (DM Mono 500, 44px, gold) with two-line labels.
3. **The story.** Three "moments", each a visual (up to 720px) beside a caption block, alternating sides with 240px between them. Between 900 and 1240px the visual shrinks and the caption column holds 340px. A caption has three parts:
   - a gold mono label ("01 — The problem");
   - a heading (Outfit 600, 32px);
   - 1–2 sentences, or short paragraphs split by a blank line when a moment needs more.

   Under the visual: an optional **artifact label** (`t-cue`, `text-tertiary`, centred under devices) saying what the visual is, and an optional **prototype link** (gold `t-eyebrow` with `→`) that opens the prototype overlay. The link sits under the thing it opens, never in the text column.
4. **Before / after.** Two phone-sized visuals side by side, captions centred ("After" in gold).
5. **Key decisions.** A rule, the label above, then 3 columns across the full width (up to 380px each), each with a gold mono number, a heading (24px), and two short paragraphs: the choice, then what it cost.
6. **Process.** One line of intro, then:
   - **Sketch → Shipped:** a starlight sketch, a dotted line ending in a gold dot, then the shipped phone.
   - **From the notebook:** a row of starlight sketches on a dotted path with gold dots, mono captions, left-aligned.
   - Clicking any sketch opens the **paper overlay** (below).
7. **Next.** Closing line (Outfit 300, 40px). Then a rule and a row with "← Back to the walk" on the left and the next study on the right ("Next · 02 / 03", title, and a small phone that fades out at the bottom).

Section spacing is 200px down to the story, then 280px between every section after it (before/after, key decisions, process, next); the hero is full height. Content max width is 1280px, padded 40px left and 88px right (the right side leaves room for the reading path).

**Reading path:** reuse `SidePath` on the right edge with one node per section (Overview, Outcome, The story, Key decisions, Process, Next):
- the line fills gold up to the current section;
- the current node is gold, 10px, with a glow;
- the nodes are links.

## Viewer, phone (`renders/07-01 … 07-07`, `08`)

- **Hero** (match board U18 exactly):
  - the whole front phone, 200px wide, upright, with a gold glow at 0.4;
  - 116px from the top of the page, so there's slightly more space above the phone than below;
  - 36px below it, the **eyebrow doubles as the back link**: "← ShockTalk · 01 / 03" in gold (it stays gold on hover) and links to the picker;
  - title (44px), one sentence (Outfit 300, 20px), and the meta grid (2×2) with its top rule.
- **Outcome:** stats stacked as rows (28px number on the left, label on the right).
- **Moments:** a visual, its label and prototype link (20px below), then its caption (40px below). 160px between moments. The "screens" moment is a horizontal swipe row of 168px phones with scroll-snap.
- **Meta grid:** Role and Timeline side by side, then Tools, then Team on its own full-width row.
- **Before / after:** two 132px phone-sized visuals side by side.
- **Process:** sketch → dot → shipped phone side by side, then the notebook as a swipe row of 200px sketches.
- **Next:** the next study with a small fading phone, then "← Back to the walk".
- **Reading progress:** a 2px gold bar across the very top (`width = scroll %`) instead of the side path.
- Section spacing is 128px down to the story, then 176px between every section after it (Outcome 96px); page padding is 24px. Key decisions are 40px apart.

## Visual slots and devices

Visual kinds in `data/caseStudies.ts`: `phone`, `pair`, `phones`, `image`, `render` (a device already in the picture), `video`, `sketch`, `script`, and `compare`.

A `sketch` can be a moment's visual: the starlight page at 340 × 460 (260 × 320 on phones), opening the paper overlay like every sketch. Use it when the notebook page is the evidence for that moment, and don't repeat it in the notebook row below.

A decision can carry evidence (`visual`, `caption`). When any decision has one, Key decisions becomes rows: the decision's text always on the left (380px), its evidence on the right at the moments' 480px height, 200px between rows; phones put the evidence 40px under the text and 112px between decisions. Never stack visuals under a text grid: the proof sits beside the claim. One visual per decision; for the organizer and member sides of one thing, use `kind: "desktop"` (a portal screenshot in its own shape, with the phone in front). Without evidence, decisions stay a three-column grid. Process: the notebook row centres three pages or fewer at a fixed 320px each; 112px from the intro to sketch → shipped and 200px from there to the notebook (56px and 96px on phones). See DESIGN-SYSTEM.md, Layout, for the general rules.

- **`compare`** wipes between two screenshots of the same screen with a draggable gold line (`CompareSlider`, a range input over the frame, so touch and keyboard work). Each pair shares one aspect ratio; crop both to it. Several pairs get a row of mono tabs above the frame. Labels sit under the frame, never over the screens: `← Before · year` in tertiary, `After · year →` in gold. A pair with `after: null` shows the before screen alone and a `[New-portal screen needed]` label until its match is shot. A study's `beforeAfter` can use the same slider with `compare`, full width, for wide desktop screenshots that are unreadable side by side.

- **`laptop`** (Nov 28, 2026) puts a desktop screenshot in a laptop frame (`LaptopFrame`, sized in container units, same dark metal and accent rim glow as `PhoneFrame`), so desktop work sits on the sky the way phones do. The screen is 1512 × 982; `focus` is the CSS object-position for what shows. Works as hero, picker, moment, decision, before/after and next-study visual. Desktop screenshots never sit bare on the sky; an email or other phone-shaped screen goes in a `phone` with a 9:41 bar.
- **Inspiration** (`study.inspiration`, Nov 28, 2026, reworked for hierarchy the same evening): its own section after the story, in three levels. (1) A muted "Inspiration" label, a heading (Outfit 600, 44px desktop / 34px phone) with one line of intro beside it. (2) The favorite reference beside what shipped, large, both centred on the same part of the page (the map), "Reference" label in tertiary and "Mine" in the accent, then "What I kept" under the reference and "What I changed" (accent) under mine. (3) "Also studied": the other references small and quiet in a row (4 columns from 1101px, 2 from 600px, 1 on phones), each a mono name and one line. Austin's process starts with the best examples of the thing he's making; show it.
- **Compare in a laptop** (`beforeAfter.compare.device: "laptop"`, Nov 28, 2026): when the rest of a study shows desktop screens in laptops, the before/after slider sits inside one laptop screen (max 980px, centred), with the labels under the laptop. Never two laptops of different sizes and glows side by side. Both screenshots are cropped to one ratio.
- **Laptop heroes** get a wider gap to the text (96px, 128px from 1241px) and a smaller laptop (440px, 520px from 1241px). The desktop hero title sits 24px under the eyebrow on every study. The next-study laptop is shown whole, never faded, 64px from its title (40px above the label on phones).
- **`ratio`** on a `laptop` visual sets the screen's aspect ratio. Pass the screenshot's own ratio (e.g. `2000 / 1155`) whenever cropping would cut off part of the interface, such as a drawer or a nav; the default 1512 × 982 crops with `focus`.

- **`glass`** (Nov 29, 2026) draws ShockTalk's glass live with the app's own recipes (`data/glass.ts`, every value cited to the Sketch file or the app's code) over the app's ocean video (`/videos/glass-ocean-*.mp4`, played only on screen, never under reduced motion). `view: "phone"` (a recreated home screen) is retired: Austin rejected an invented screen as the hero (Nov 29, 2026). `view: "anatomy"` is a 3:2 stage (square on phones) with the app's header, gold buttons and three photos behind one draggable tile (arrow keys move it too), then mono recipe tabs (Sketch 2020 · Web 2025 drawn live; iOS 2026 · Android 2026 swap the stage for a real device capture, `recipe.capture`, since native blur can't be redrawn in CSS, with their layer values still listed and the switches disabled) and a layer list (Blur, Tint, Frost, Shadow, Content). A “Drag me” chip sits over the tile until the first drag or arrow key whose switches turn each layer off and whose mono readout says that layer's values. Controls sit under the stage, never over it. Keep photos behind the tile: over the soft ocean alone, blur and no blur look the same.
- **`compare` in a phone** (`device: "phone"`, Nov 29, 2026): phone screenshots wipe inside a 280px phone frame (220px on phones), with no Dynamic Island, since one side may predate it. Labels sit under the phone and never wrap. `pending` sets the label for a pair whose after screen isn't shot yet.
- **Android phones** (`kind: "phone"`, `android: true`; compare pairs with `ratio: 720 / 1600`): the frame takes the 9:20 screen so nothing is cropped, with a punch-hole camera instead of the Dynamic Island.
- **A placeholder phone** (`kind: "phone"`, `screen: null`, `placeholder: "[…]"`): an empty screen with a bracketed label, for screenshots on the way.
- **`script`** sets a document as live text, styled like the page. Because it is text beside text, its moment gets a wider gap to the caption: 160px on desktop (80px below 1240px), 56px on phones.
  Styling: a gold `t-eyebrow` title, a 12px DM Mono subtitle in `text-tertiary`, then numbered items (DM Mono 12 numbers, Outfit 300 17px / 1.5 on desktop, 16px on phones, 18px apart). The item that matters is gold, with an 11px mono note under it. Questions only: interview answers stay anonymous.
- **`video`** plays muted and looping inside `PhoneFrame`. Set `notch: true` when the footage was recorded on an iPhone X: the frame drops its Dynamic Island and the recording's own notch shows.
- **Process timeline** (`process.timeline`): for a study whose process is research, not sketches. Dated steps on a dotted vertical path with gold dots (the notebook's path turned on its side): a gold `t-cue` date, an Outfit 600 title (22px, 19px on phones), and a line or two of detail. It sits under the Process intro, aligned with it.
- **Reading copy in captions and decisions** runs at line height 1.7, 24px below its heading on desktop, with 20px between paragraphs. The deck under a study title is one sentence; backstory belongs elsewhere.
- **Prototype overlay** (`PrototypeButton`): the original InVision export lives in `public/prototype-2020/` and opens in a glass `<dialog>` at 520 × 900, scaled to fit. The iframe loads only when opened.
  - Any clickable original can use it: a moment's `prototype` takes `width`, `height`, `note` (the mono line under it) and `rounded` (a phone-shaped clip with the overlay shadow, for an export with no skin of its own). Defaults are the 2020 export: 520 × 900, "Original InVision prototype · 2020".
  - **Glass gallery** (Nov 29, 2026): the ShockTalk app's own glass components on one real screen, exported for web with React Native Web, hosted in `public/glass-gallery/` and opened from Glass UI moment 02 ("Open the glass gallery", 390 × 844, rounded). Import an export with `tools/import_glass_gallery.sh <dist>`. The screen is `screens/GlassGalleryScreen.js` in the app; see the playbook for the build command.

- **Devices sit directly on the sky.** No frames, panels or borders around them. Reuse `PhoneFrame` (glow strength per spot: 0.4 hero/active, 0.25 secondary).
- **A fading device** (picker on phone, next-study preview): a mask on a wrapper that extends 80px past the phone on the top and sides: `mask-image: linear-gradient(#000 0, #000 72%, transparent 100%)`.
- **Placeholder slot:** a 1px dashed border at `rgba(255,255,255,.3)`, fill `rgba(255,255,255,.03)`, radius 16–20, centred mono label in [brackets]. Real images replace it with the image alone, at the same radius.

## Starlight sketches (locked)

Raw process sketches are shown as ink drawn in starlight, never as white paper on the night sky.

- **Make them** with `tools/starlight_sketch.py scans.pdf --out public/sketches --names …`. It writes `sk-<name>.png` (the ink recoloured to #FFF4E1, transparent background) and `scan-<name>.jpg` (the original page).
- **Display:** `background: url(sk-…) center/contain no-repeat; filter: drop-shadow(0 0 5px rgba(255,244,225,.35)); opacity: .9`. On hover: `opacity: 1; translateY(-4px)`. Notebook rows align left (`background-position: left center`).
- **Paper overlay (glass):**
  - a full-viewport `<dialog>` with `rgba(4,6,14,.55)` and `backdrop-filter: blur(18px)`;
  - the scan sized `min(76vh × 0.703, 84vw)`, aspect 1823/2593, rotated −1.2deg, radius 4px, shadow `0 30px 90px rgba(0,0,0,.65)`;
  - mono caption "Original page · [name]";
  - a 44px glass close button;
  - Esc, the close button or a click outside closes it; focus returns to the sketch.
- Every sketch is a `<button>` with `aria-label="Sketch: [name]. Show the original page"`.

## Motion

- Use the existing tokens: ease-enter `cubic-bezier(.2,.7,.2,1)`, 0.3s for links and 0.7s for visuals.
- Respect `prefers-reduced-motion`: no crossfade movement, no hover lift, instant overlay.

## Accessibility

- The picker list is a `<nav aria-label="[project] case studies">`.
- The device area is `aria-hidden` (the list carries the meaning).
- The viewer uses one `<section aria-label>` per part, the reading path is a `<nav>`, and the stats are text, not images.
- Keep the walk's contrast fixes: secondary text is 0.82 white over the scrims.

## Assets

- `public/screens/`: shocktalk-home, shocktalk-talking-circle, **shocktalk-events (new)**. The events screenshot still has its original 12:54 status bar; give it a clean 9:41 bar like the others before launch.
- `public/sketches/`: 5 starlight sketches and their 5 scans, from the ShockTalk "Tractional" notebook.

## Before launch (permissions and privacy)

- A sketch (category page) has handwritten provider names, including "Shockoe Will". If they're real people, get consent or blank the names out of both the sketch and the scan.
- Same as the walk: Aiyana Smith appears on the home screen (consent or a fixture provider).
- No PHI anywhere in screens, sketches or captions.

## Notes on the boards

The boards in `boards/` are the canvas source with image URLs rewritten to this repo's paths (`/screens/…`, `/sketches/…`). The two sky stills they use as a backdrop (`/case-studies/sky-stop-*.jpg`) are in this folder for reference only. In the site, use the live `SkyCanvas`.
