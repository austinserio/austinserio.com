# austinserio.com: Path of Souls

The source for my portfolio, **[austinserio.com](https://austinserio.com)**. Scrolling walks you along the Milky Way, the path of souls, one project at a time, and each stop opens into case studies.

Next.js (App Router) · React · TypeScript · Tailwind CSS v4 · static export on Cloudflare Pages

> **About the Glass UI:** ShockTalk's Glass UI design system is proprietary, so it isn't in this repo. The interactive glass specimens in the Glass UI case study are replaced with a screenshot and a placeholder. [See them live](https://austinserio.com/work/shocktalk/glass-ui).

## What's interesting in here

| Path | What |
| --- | --- |
| `lib/sky/` | A framework-free canvas engine that draws the Milky Way procedurally: the galactic band (built off the main thread in a web worker), the prairie grass in the wind, and each project's constellation mark |
| `components/Walk.tsx` | Full-screen scenes that scroll from stop to stop, with reveal phases |
| `components/case/` | The case-study picker and viewer: before/after compare sliders, phone and laptop frames, timelines |
| `components/PolicyMap.tsx` | The MMIP policy map, with live data and a bundled fallback snapshot |
| `app/tokens.css`, `design/DESIGN-SYSTEM.md` | The Path of Souls design system as a Tailwind theme, and the rules behind it |
| `design/` | Design boards, renders and specs the build was matched against |

## Run it

```bash
npm install
npm run dev
```

`NEXT_PUBLIC_SITE_URL=https://your-domain npm run build` writes the static site to `out/`.

## How this repo is maintained

The site deploys from a private repo. This public copy is generated from it with `scripts/sync-from-private.py`, which leaves out the Glass UI and internal working files.

© Austin Serio. Source shared for viewing; please don't reuse the design or content.
