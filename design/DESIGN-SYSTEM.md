# Path of Souls

The design language of Austin Serio's portfolio. Visitors walk the Milky Way as the path of souls: one full-screen scene per stop, each project a star on the way, ending at a resting place. The sky is the only surface. Everything else is type, light and a few devices floating in it.

This system covers the portfolio only. Source of truth: the Path of Souls Portfolio canvas, board T.

## Principles

1. **The sky is the material.** No cards, panels or glass on the page. Text sits directly on the sky with a soft radial `scrim` behind it that nobody should see as a shape. Glass is reserved for overlays: the paper overlay for sketches and the prototype overlay. The mobile menu is lighter still, a thin tint and blur over the sky (see Overlays). The one exception is product evidence (Nov 29, 2026): the Glass UI study draws ShockTalk's own glass live, with the app's recipes copied from its code (`data/glass.ts`), inside a phone frame or a rounded stage over the app's ocean video. That is a specimen of the product, never page chrome: no site UI is ever glass. Only recipes a browser draws exactly are drawn live (the 2020 Sketch recipe and the web recipe). iOS (Apple's native material) and Android (Skia) appear only as real screenshots. **Never present a recreated product screen as the product** (Austin, Nov 29, 2026): heroes, moments and decisions show real captures.
2. **One accent per stop.** Each stop owns exactly one accent: `accent-gold` for ShockTalk and the path itself, `accent-blue` for WocconWaker, `accent-teal` for MMIP (the tracker's own accent, drawn from the UIC logo; Nov 28, 2026, replacing coral, which clashed with the tracker's screens). The eyebrow, stats, link, side-path fill and device rim glow all take it. Never mix two accents in one stop.
3. **Weight and scale carry hierarchy, not colour.** Three type voices (Outfit for display, Jost for reading, DM Mono for labels and data), a few large jumps in size, and three text levels: `text-primary`, `text-secondary`, `text-tertiary`.
4. **Balanced pairs, not edges.** A stop's text and its device are centred together as one unit with `pair-gap` between them, mirrored on the WocconWaker stop. Don't pin text and device to opposite edges of a grid.
5. **Starlight is white.** Star marks are pure white starlight with clear outlines. Never accent-coloured, never filled with flat colour.
6. **Show the real work.** Devices hold real screens (with clean 9:41 status bars), and the MMIP map pulls live data. No fake UI, no invented numbers.
7. **Every artifact says what it is.** A visual that could be mistaken for decoration gets a one-line label under it: what it is, when, and why it's there (`FIRST SKETCH PROTOTYPE · 2020 · A NEWS FEED FOR INDIAN COUNTRY`). An artifact that carries its own title (an interview script) needs no second label.
8. **Text is never an image.** Documents, scripts and quotes are set as live text in the system's type, styled to echo the page they came from. Images of text don't reflow on phones, can't be read by screen readers, and blur on large screens.
9. **Devices match their era.** Footage recorded on an iPhone X keeps its notch: no Dynamic Island drawn over it. Today's screens get today's frame.

## Content and voice

- **Contact is one button** (Nov 28, 2026). The resting place offers "Email me →", a white pill that opens the visitor's mail app. The address is never printed on the page or in its HTML: it is stored in pieces and put together in the browser, out of reach of spam crawlers. No copy button, no address field.

- Eyebrows read `Industry · What it is`, uppercase in DM Mono: `HEALTHCARE · TELEHEALTH PLATFORM`, `LANGUAGE TECH · AI TUTOR`, `DATA · DOCUMENT EXTRACTION` (Nov 28, 2026: product areas, not causes).
- **Frame the work as product craft.** Lead with what was designed and built; the communities served are context, not the headline.
- **Homepage copy is tech-portfolio copy** (Nov 28, 2026, after Austin). Lead with craft and shipped products, not mission or social impact: no "with and for Indigenous communities" in the hero, no cause words in eyebrows. The hero subline reads "I design and build products from research to production, across healthcare, language tech, and civic data." The path intro is Austin's own origin story (the iPhone, his first Android ROM in 2011, his first Bootstrap site in 2013); keep it in his words. Background is a plain fact, never a story the visitor has to decode.
- **Role and city come first** (Nov 28, 2026): the hero eyebrow reads `PRODUCT DESIGNER & ENGINEER · BROOKLYN`, as senior portfolios lead with what you are and where.
- **The resting place links out**: `LinkedIn · Résumé · GitHub` (github.com/austinserio, where WocconWaker is public).
- **"Read the case study" counts.** It reads "Read the case studies" when the project has more than one (the link then opens the project's list of studies).
- **Each stop links to the shipped product with a caption under its device** (Nov 28, 2026, after Austin tried a quiet text link, then a white pill, and found both cluttered the text column). Nothing is added to the text column: no buttons, no pills, no store badges.
  - Copy, one per stop, opening in a new tab: `GET THE APP →` (shocktalk.io, which carries both store links), `ASK IT A QUESTION ON MESSENGER →` (m.me/wocconwaker), `OPEN THE LIVE TRACKER →` (policy.urbanindigenouscollective.org). Data lives in `project.live` in `data/projects.ts`.
  - Type: the eyebrow's (DM Mono 12 caps) in `text-secondary`, with the Outfit `→` that slides 5px on hover; the whole caption turns the stop's accent when the caption or the device is hovered.
  - Readability: a soft, wide, low-opacity radial scrim behind the caption (`rgba(4,6,14,.5)` at the centre fading to nothing) and a faint 16px text glow. It must read over the brightest part of the Milky Way without looking like a dark patch; never a heavy drop shadow.
  - Placement: on desktop the caption hangs under the device out of the layout flow, so it never moves the device. ShockTalk's centres under the front phone, not the pair. Phones get 20px above the caption; the map, which is wide and already has its legend row, gets 32px. On phones the caption sits in the flow between device and text.
  - Clicking: with a mouse on a desktop layout, clicking the phones opens the same link; on touch screens only the caption does, so a scroll never leaves the site. The map's states keep their own taps, so only its caption is a link.
- Lead with what the product does, then the role. Keep jargon (RAG, OCR) in the tech line, not the first sentence.
- Two stats per project at most: a number and a two-line plain label (`94%` / `cheaper to run after the rebuild`). Real figures only; unknowns stay as `[#]` placeholders.
- Small numbers stay honest: `4 / 4 pilot users`, not `100%`.
- Body copy that runs past about 60 words splits into short paragraphs (a blank line in the data). Past about 100 words, cut before you add space.
- Use every real screen you're given. When a name or record can't be shown, rename it to something generic (`Test Client`) or crop above it, rather than dropping the screen.
- Cultural care: Woccon words, the Waccamaw seal and any tribal material need the Nation's permission before they are shown. Provider names and photos need the provider's consent.

## Colour

The ground is `night-900`; the sky gradient runs `sky-zenith` → `sky-high` → `sky-deep` → `sky-low` → `sky-dusk` → `horizon-glow` from top to horizon, so the background reads as deep twilight, not neutral black. Text is white at three levels. The three accents are saturated so they pop against the dark: all pass 4.5:1 on `night-900` (gold about 13:1, teal about 9:1, blue 6.6:1).

**Choosing a project's accent** (Nov 28, 2026, after MMIP's coral clashed with the tracker's own screens): take it from the product's own design system when it has one, so the screenshots and the page agree. MMIP is `accent-teal` #3fbfa7, the tracker's accent, drawn from the UIC logo. A new accent must sit well apart in hue from the others (gold 43°, teal 169°, periwinkle 227°) and pass 4.5:1 on `night-900`. **Pick screens that carry the accent:** a state, bill or status shown in the accent colour (a passed state in teal), not one in a status colour that fights it (a failed state in yellow).

The map has its own set: `map-passed` (teal) and `map-failed` (yellow), matching the tracker's own map, `map-passed-pending`, `map-failed` hatched with `map-failed-pending` so failed never depends on hue alone, and `map-empty` to keep the US silhouette visible over the band.

## Typography

| Voice | Family | Used for |
| --- | --- | --- |
| Display | Outfit | hero 72, title 60, email 26, intro 28, wordmark, buttons, nav |
| Reading | Jost | body 16, body-lg 17, small 14 |
| Labels and data | DM Mono | eyebrow 12 caps, stat 22, tech 13, cue 11 caps (also artifact labels, in `text-tertiary`) |

Fonts load from Google Fonts: `Outfit` (200-700), `Jost` (400, 500), `DM Mono` (400, 500). Headings balance their lines; paragraphs avoid orphans (`text-wrap: balance` / `pretty`). The wordmark is one word, AUSTINSERIO: AUSTIN at 700, SERIO at 300, links at 200.

## Layout

- Each scene is one full viewport. On desktop every stop snaps; on phones every stop snaps to its start and scrolls freely inside, with about 28% of the screen of room below the last line so text can be brought up to the middle.
- Stops centre their text and device as a pair. Text column up to 440px; ShockTalk gap 144px, WocconWaker 136px (mirrored), MMIP 96px.
- **A stop's text breathes** (Nov 28, 2026, after Austin: "Read the case study absolutely needs more of a gap"). Eyebrow → title 20px, title → description 28px, description → stats 40px, stats → tech line 40px, tech line → "Read the case study" 28px (about 40px to the text, inside its 44px target). Every stop still fits a 640px-tall screen.
- **Phones step down on short laptop screens** (Nov 28, 2026), so a phone and its caption fit between the header and the bottom of the screen: from 1241px wide, 0.9 at 801–900px tall, 0.8 at 681–800px, 0.7 at 680px and under; 1101–1240px wide drops from 0.82 to 0.7 under 760px tall; 900–1100px from 0.66 to 0.58 under 700px. Tall screens keep full size. Check a new device at 1280×640, 1440×790 and 1512×860 before shipping.
- Breakpoints: `bp-laptop` 1240, `bp-compact` 1100 (shrink devices, never wrap), `bp-phone` 899 (stack device over text, hide the side path, menu button), `bp-tablet` 600 (the phone layout with tablet margins).
- **Nothing scrolls sideways.** Scrims and glows may reach past the screen edge, but a page never gains a horizontal scroll: on phones and tablets, a reading page clips its content at the edge.
- **Tablets get real margins** (Nov 28, 2026, after Austin: "not enough margin on left and right to let things breathe"). On reading pages and study lists the side margin is `--gutter`: 24px on phones; from 600px at least 56px, widening so the column never runs past 680px, centred. Full-bleed strips (notebook pages, phone rows) bleed by the same gutter, and the header's wordmark lines up with it. Between 900 and 1240px the left margin is 64px (40px from 1241px); the right keeps 88px for the reading path.
- Spacing is an 8-point scale: `space-1` to `space-9`.
- **Reading pages open tight, then breathe.** The hero, the outcome and the gap into the first story moment read as one opening, so they stay close. From moment 01 down, every block gets close to a screen of its own, so one idea never crowds the next.

  | | Desktop | Phone |
  | --- | --- | --- |
  | Into the story (before moment 01) | 200px | 128px |
  | Between story moments | 240px | 160px |
  | Between sections after the story (before/after, key decisions, process, next) | 280px | 176px |

- Phones need more air than the boards suggest, not less: text stacks under visuals, so every gap does double duty. On phones, 40px sits between a visual and its text, and 20px between a visual and its label.
- When a short field and a long one share a grid row on a phone (Role · Team), the long one gets its own full-width row.
- Text beside text needs more air than text beside a picture, because two blocks of type read as one. When a visual is itself text (an interview script, a quote), the gap to the copy beside it doubles: 160px on desktop (80px between 900 and 1240px), and 56px when it stacks on a phone. The same applies to key decisions. A wide screenshot beside text, and a desktop shot with a phone at its near edge, get 128px (64px between 900 and 1240px); everything else keeps 96px (Austin, Nov 28, 2026: the WocconWaker study read too close at 96px).
- Every element gets room of its own. Reading text never runs in columns narrower than about 300px: if a side label would squeeze three columns, the label moves above them. A heading sits 24px above its text, paragraphs 16–20px apart, and reading copy keeps a line height of 1.7 and a measure under about 75 characters.
- Between 900 and 1240px, side-by-side layouts flex: the visual shrinks toward its max width and the text column holds at least 340px. Text never gets squeezed to fit a fixed-width visual.
- **Proof sits beside its claim** (Nov 28, 2026, Talking circles' Key decisions, after Austin: "you just slapped a bunch of shit together"). When a block of text has evidence, the evidence goes next to that text, never piled under a grid of several texts where the reader has to match them up. Repeated blocks with evidence become rows: text always on the same side (left, 380px), its evidence on the right, every row the same visual height (480px), 200px between rows on desktop; on phones the evidence sits 40px under its text and 112px separates one block from the next.
- **One picture per point.** A row gets one visual. When the point has two sides (the organizer's portal and the member's phone), compose them into one picture: the desktop screenshot in its own shape behind, the phone in front at the lower left. Never stack two visual rows under one point.
- **Fewer, stronger screens.** A sequence shows only the steps that change something (Live Activity: head out → at the door → NDN time); drop the screen that repeats the one before it. Three phones fit beside a 380px text column; four don't.
- **Short rows don't stretch.** A row of three items or fewer (notebook pages, phones) keeps fixed widths and centres as a group; it never spreads across the full width with empty space between items. Captions under a fixed-width item stay to one line.

## Devices and screens

Every screen sits on the sky inside a device; never a bare screenshot.

- **Phones** use `PhoneFrame` with a 9:41 status bar baked into the screen. A screen from another app (an email, a Messenger thread) shows that app's real chrome and starts from the top of its content: the monthly digest is an iOS Mail mock (glass back button, subject, up/down arrows, the floating bottom toolbar) opening on the UIC logo.
- **Desktop screens** use `LaptopFrame` (`components/case/LaptopFrame.tsx`, `kind: "laptop"`): the same dark metal and accent rim glow as the phones, sized in container units so one frame works at any width. The screen defaults to a MacBook Pro 14" (1512 × 982) and crops with `focus`; pass the screenshot's own `ratio` whenever cropping would cut off part of the interface (a drawer, a nav, a sidebar). A laptop's frame can also hold live content, such as the comparison slider.
- **Laptop heroes** get a smaller laptop (440px, 520px from 1241px) and a wider gap to the text (96px, 128px from 1241px) than phone heroes, because a laptop is wide. On phones and tablets, where the laptop stacks above the title, it gets clear room: 40px more above it and 80px below it on phones; 64px above and 112px below on tablets, where the laptop grows to 520px (Nov 28, 2026: it read cramped). The next-study preview shows a laptop whole, never faded, 64px from the title (40px above the label on phones).
- **Study lists fit the screen** (Nov 28, 2026, after Austin: "the iPhones get cut off, and the MacBook looks tiny"). A project's list of studies has one device area beside it, as tall as the screen allows (between 380 and 700px) and held in view while the list scrolls. Each visual scales to fit it: phones never grow past their own size and are never cut off; a laptop grows up to 1.5 times and may use the right margin, since the list page has no reading path. Between 900 and 1240px the list column narrows to 460px and its title to 52px so the device keeps room.
- **Before and after of the same screen** is one drag-to-compare slider. When the study's other screens are laptops, the slider sits inside one laptop (max 980px, centred), never two laptops of different sizes and glows side by side. Both screenshots are cropped to one ratio. With no text beside either side, the one caption is centred under it in Outfit 500 (21px desktop, 19px phone), 64px below (48px on phones).
- **Capture well.** Centre a screenshot on its subject (the map, not the top of the page) and match its colours to the real product. Captures from the built-in browser pane come out washed out and only about 800px wide: correct them with `tools/fix_capture_color.py`, or use full-resolution Safari screenshots or the designer's own Figma exports. Never show a screenshot whose colours or crop misrepresent the design.

## Reading-page patterns

- **Hero** (Nov 28, 2026, after Austin: the hero "feels dense"). The back link sits 80px above the eyebrow (Nov 28, 2026, after Austin: it read cramped against the hero at 40px), on a study's own page and on a project's list of studies alike, at every size (never closer because the screen is short, never further because it's tall). Then eyebrow → title 28px, title → summary 32px (summary paragraphs 20px apart), summary → Role/Timeline/Team/Tools 48px, and 28px between those fields. On phones, where the gold eyebrow is itself the back link, the title sits 12px under it, the summary 24px under the title, the fields 40px under that.
- **Hero type scales with the column**, so the two-column hero never crowds between 900 and 1240px: the title is 52px to 1100px, 62px to 1240px, 72px from 1241px; the summary 19px, 21px, then 24px. Phones keep 44px and 20px.
- **Next:** on phones the next-study preview sits 112px under the closing paragraph, so it reads as its own block.
- **Inspiration** (`study.inspiration`): Austin's process starts with the best-made examples of the thing he's building, so show it. Three levels: a muted "Inspiration" label with a heading (Outfit 600, 44px desktop, 34px phone) and one line of intro beside it; then the favorite reference beside what shipped, large, centred on the same part of the page, with "What I kept" under the reference and "What I changed" (in the accent) under his; then "Also studied", the other references small and quiet in a row (4 columns from 1101px, 2 from 600px, 1 on phones), each a mono name and one line.
- **Quotes from people who aren't cleared** stay short and unnamed ("an attendee"); never name anyone from a meeting chat or survey.

## Motion

Two curves (`ease-enter`, `ease-travel`) and three durations (`dur-short` 0.3s, `dur-medium` 0.7s, `dur-long` 1.2s). On arrival at a stop: the constellation draws itself, then its stars stream into the device (`ease-travel`, `dur-long`) and the screen wakes; the text staggers in 80ms apart. The full reveal plays the first time; repeat visits get a half-second shimmer. Respect `prefers-reduced-motion`: no reveal, no tilt, the sky painted once.

## The sky (a pattern, not a component)

A canvas engine draws the Milky Way traced from a reference photograph: band shape, rifts, dust, pink knots, about 100k stars, a few twinkling, a shooting star now and then. A camera eases between stops. A thread of light (`starlight`) is drawn up the band as far as the visitor has walked, with an ember at its head and a node per stop that lights in its accent; at a stop the thread steps back to 30%. On phones the engine draws at lower density with no full-screen filter. The resting place pulls back to the whole path and shows every mark beside its node, clickable to return.

- **The band arrives early** (Nov 28, 2026, after Austin: "sometimes it feels like I'm staring waiting for it to load"). The band is painted from the horizon up, in slices, and begins rising out of the mound as soon as its first rows land (about 0.7s on a laptop), never climbing past what's painted; the rise takes 2.6s.
- **The field has no seams.** The prairie photograph is anchored on the footpath; wherever the path sits far to one side (the resting place), the field continues in a mirrored copy past the photo's edge, and the wind runs a screen width either side of the path.
- **Closing marks stand clear of the band.** At the resting place each mark sits as far from the path as its side of the screen allows (centre 560 to 950 world units out), so no mark overlaps the band. Their names carry a soft dark halo so they read over bright stars; the halo is drawn once and reused, never as a per-frame canvas shadow, which stalls the page.

## Iconography and marks

There is no icon set. The marks in Assets › Marks are constellations, drawn as stars along an outline: the medicine wheel (ShockTalk), a waveform placeholder (WocconWaker, until a mark is chosen with the Nation), and the MMIP handprint traced from the MMIP mark. Glyphs in UI are typographic: `→` on links, `·` as a separator, a CSS chevron for the scroll cue.

## Overlays

**The mobile menu** (Nov 28, 2026) is a full-screen `<dialog>` that lets the sky through: a thin `rgba(4,6,14,.42)` tint and a 14px blur, no milky sheen. Its own header row sits exactly over the page's, so the wordmark stays put and the burger's two lines turn into an X in place (`dur-short`); Home, Work and Contact rise in 70ms apart, starting at 120ms. Closing (the X, Esc, or a link) reverses it and the sheet fades out over 320ms before the dialog closes.

Other overlays are full-viewport `<dialog>`s in glass: `rgba(4,6,14,.55)` with an 18px backdrop blur, a 44px glass close button top right, closed by Esc, the button or a click outside, with focus returned to what opened them. Anything heavy inside (a scan, an embedded prototype) loads only when the overlay opens. Fixed-size embeds, like an InVision export with its own phone skin, render at their natural size and scale down to fit the window, phones included, rather than being cropped.

## Do and don't

- Do: the live product as a caption under its device; real side margins on tablets; one fixed gap from the back link to the eyebrow; devices scaled to fit the screen on study lists; a mailto button rather than a printed address; white starlight marks; one accent per stop; text on the sky with a scrim; real screens; a label under every artifact; documents as live text; the device of the era; a drag-to-compare slider for before and after of the same screen (inside a laptop when the screens are desktop); desktop screens in laptops; screens that carry the project's accent; the favorite reference beside what shipped; more space between sections the further down a reading page goes; evidence beside the text it proves; one composed picture when a point has two sides.
- Don't: buttons, pills or extra links for live products in a stop's text column; heavy dark shadows behind captions; horizontal scroll at any size; phone-width margins on tablets; devices cut off at the bottom of the screen; an email address printed in the page; a milky glass menu; per-frame canvas shadows; yellow-and-black buttons; serif type; accent-coloured stars; cards or panels behind text; generic stock skies; decorative lines beside text blocks; tilted layout grids that push content to the edges; screenshots of text; a Dynamic Island on 2020 footage; full-sentence captions where a label will do; labels laid over screenshots (they go under the frame); sections below the first story moment packed as tight as the opening; a pile of visuals under a grid of texts; two visual rows under one point; short rows stretched across the page; a desktop screenshot bare on the sky; crops that cut off part of the interface; washed-out captures; faded laptop previews; a project accent that clashes with its own product's colours.

## Accessibility

Text meets 4.5:1 on its scrimmed ground. Every interactive thing is a real link or button with a 44px+ target and a 2px `accent-gold` focus ring (`radius-focus`). The map's failed states are hatched, and state details are readable on hover and tap. Tilt, reveals and the sky's motion stop under reduced motion.
