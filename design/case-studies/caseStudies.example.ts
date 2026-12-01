/**
 * Case study content. Placeholder copy in [brackets]; Austin writes the real copy next.
 * Suggested home: data/caseStudies.ts (and add `studies` lookups beside data/projects.ts).
 */

export type Visual =
  | { kind: "phone"; screen: string; alt: string }                    // one phone, /screens/*.jpg
  | { kind: "pair"; front: string; back: string; alt: string }        // tilted pair, as on the walk
  | { kind: "phones"; screens: (string | null)[]; alt: string }       // a row; null = placeholder slot
  | { kind: "image"; src: string | null; alt: string; label?: string } // photo / diagram; null = slot
  | { kind: "sketch"; name: string; alt: string };                    // /sketches/sk-<name>.png + scan-<name>.jpg

export type CaseStudy = {
  project: "shocktalk" | "wocconwaker" | "mmip";
  slug: string;                 // /work/[project]/[slug]
  index: number;                // 1-based, for "01 / 03"
  title: string;
  summary: string;              // one line, used in the picker
  deck: string;                 // one sentence under the title
  meta: { role: string; timeline: string; team: string; tools: string };
  hero: Visual;                 // desktop pair; phone shows the front screen only
  pickerVisual: Visual;         // what the picker shows when this row is active
  outcome: { value: string; label: string }[];          // exactly 3
  moments: { label: string; heading: string; body: string; visual: Visual }[]; // 3
  beforeAfter?: { before: Visual; after: Visual; caption: string };
  decisions: { heading: string; body: string }[];       // 3
  process: {
    intro: string;
    sketchToShipped?: { sketch: string; shipped: Visual; sketchLabel: string; shippedLabel: string };
    notebook: { name: string; caption: string }[];
  };
  closing: string;
};

const PH = "[One line: the problem, who it was for, what changed.]";

export const CASE_STUDIES: CaseStudy[] = [
  {
    project: "shocktalk",
    slug: "talking-circles",
    index: 1,
    title: "Talking circles",
    summary: PH,
    deck: "[One sentence: what this is and why it mattered.]",
    meta: { role: "[Design + engineering]", timeline: "[2024 – 2025]", team: "[# people]", tools: "[Figma · React Native]" },
    hero: { kind: "pair", front: "/screens/shocktalk-talking-circle.jpg", back: "/screens/shocktalk-home.jpg", alt: "ShockTalk talking circle and home screens" },
    pickerVisual: { kind: "pair", front: "/screens/shocktalk-talking-circle.jpg", back: "/screens/shocktalk-home.jpg", alt: "" },
    outcome: [
      { value: "[00%]", label: "[what moved, and for whom]" },
      { value: "[00]", label: "[a second measure]" },
      { value: "[0×]", label: "[a third measure]" },
    ],
    moments: [
      { label: "The problem", heading: "[What wasn’t working]", body: "[One or two sentences. Let the visual carry the detail; this says what to notice in it.]",
        visual: { kind: "image", src: null, alt: "", label: "[Research artifact — interview synthesis, affinity map, or a photo from a session]" } },
      { label: "The idea", heading: "[What we tried instead]", body: "[One or two sentences.]",
        visual: { kind: "phones", screens: ["/screens/shocktalk-home.jpg", "/screens/shocktalk-talking-circle.jpg", null], alt: "ShockTalk screens" } },
      { label: "How it works", heading: "[The flow, end to end]", body: "[One or two sentences.]",
        visual: { kind: "image", src: null, alt: "", label: "[Flow diagram — joining a circle, step by step]" } },
    ],
    beforeAfter: {
      before: { kind: "image", src: null, alt: "", label: "[Before — the old screen]" },
      after: { kind: "phone", screen: "/screens/shocktalk-talking-circle.jpg", alt: "Talking circle screen, after" },
      caption: "[One sentence on what changed between the two.]",
    },
    decisions: [
      { heading: "[A decision, in five words]", body: "[Why, in one or two sentences. Name the trade-off.]" },
      { heading: "[Another decision]", body: "[Why, in one or two sentences. Name the trade-off.]" },
      { heading: "[A third decision]", body: "[Why, in one or two sentences. Name the trade-off.]" },
    ],
    process: {
      intro: "[One line on how the work moved from the notebook into the app.]",
      sketchToShipped: { sketch: "group-page", shipped: { kind: "phone", screen: "/screens/shocktalk-talking-circle.jpg", alt: "Shipped talking circle screen" }, sketchLabel: "Group page", shippedLabel: "Talking circle" },
      notebook: [
        { name: "intake-flow", caption: "Intake flow" },
        { name: "provider-profile", caption: "Provider profile notes" },
        { name: "category-page", caption: "Category page" },
        { name: "support-staff", caption: "Support staff" },
      ],
    },
    closing: "[The closing line: what changed for the people who use it, in one sentence.]",
  },
  {
    project: "shocktalk",
    slug: "finding-a-provider",
    index: 2,
    title: "Finding a provider",
    summary: PH,
    deck: "[One sentence.]",
    meta: { role: "[…]", timeline: "[…]", team: "[…]", tools: "[…]" },
    hero: { kind: "pair", front: "/screens/shocktalk-home.jpg", back: "/screens/shocktalk-events.jpg", alt: "ShockTalk home and events screens" },
    pickerVisual: { kind: "pair", front: "/screens/shocktalk-home.jpg", back: "/screens/shocktalk-events.jpg", alt: "" },
    outcome: [{ value: "[00]", label: "[…]" }, { value: "[00]", label: "[…]" }, { value: "[00]", label: "[…]" }],
    moments: [],
    decisions: [],
    process: { intro: "[…]", notebook: [] },
    closing: "[…]",
  },
  {
    project: "shocktalk",
    slug: "the-rebuild",
    index: 3,
    title: "The rebuild",
    summary: PH,
    deck: "[One sentence.]",
    meta: { role: "[…]", timeline: "[…]", team: "[…]", tools: "[…]" },
    hero: { kind: "image", src: null, alt: "", label: "[Architecture diagram before → after]" },
    pickerVisual: { kind: "image", src: null, alt: "", label: "[Architecture diagram before → after]" },
    outcome: [{ value: "92%", label: "cheaper to run after the rebuild" }, { value: "[00]", label: "[…]" }, { value: "[00]", label: "[…]" }],
    moments: [],
    decisions: [],
    process: { intro: "[…]", notebook: [] },
    closing: "[…]",
  },
];
