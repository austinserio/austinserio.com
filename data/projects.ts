export type Project = {
  id: "stop-1" | "stop-2" | "stop-3";
  /** section index in the walk */
  stop: 2 | 3 | 4;
  variant: "shocktalk" | "wocconwaker" | "mmip";
  name: string;
  eyebrow: string;
  accent: "gold" | "blue" | "teal";
  description: string;
  stats: { value: string; label: string[] }[];
  tech: string;
  caseStudyUrl: string;
  /** where the shipped product lives: the caption under the device links to it, in a new tab */
  live?: { label: string; href: string };
  /** which generated mark, and how large it draws behind the device */
  mark: 0 | 1 | 2;
  markScale: number;
};

export const PROJECTS: Project[] = [
  {
    id: "stop-1",
    stop: 2,
    variant: "shocktalk",
    name: "ShockTalk",
    eyebrow: "Healthcare · Telehealth platform",
    accent: "gold",
    description:
      "A HIPAA-compliant platform connecting Indigenous community members with Indigenous providers. Co-founder, and sole designer and engineer.",
    stats: [
      { value: "94%", label: ["cheaper to run", "after the rebuild"] },
      { value: "70+", label: ["community interviews", "shaped it"] },
    ],
    tech: "Glass UI · React Native · Azure",
    caseStudyUrl: "#",
    live: { label: "Get the app", href: "https://shocktalk.io" },
    mark: 0,
    markScale: 1.55,
  },
  {
    id: "stop-2",
    stop: 3,
    variant: "wocconwaker",
    name: "WocconWaker",
    eyebrow: "Language tech · AI tutor",
    accent: "blue",
    description: "An interactive tutor for Woccon, the language of the Waccamaw Indian People, built on a reviewed database of everything the research says about it.",
    // Real figures only; unknowns stay as placeholders.
    stats: [
      { value: "190", label: ["language rules,", "each with its source"] },
      { value: "255", label: ["pronunciation clips", "in Messenger"] },
    ],
    tech: "RAG · Python · Language tech",
    caseStudyUrl: "#",
    live: { label: "Ask it a question on Messenger", href: "https://m.me/wocconwaker" },
    mark: 1,
    markScale: 1.75,
  },
  {
    id: "stop-3",
    stop: 4,
    variant: "mmip",
    name: "MMIP Policy Analyzer",
    eyebrow: "Data · Document extraction",
    accent: "teal",
    description:
      "Turns scanned Missing and Murdered Indigenous Persons legislation into structured data on a live map, with a local LLM pipeline analyzing hundreds more.",
    stats: [
      { value: "81", label: ["policies live", "on the map"] },
      { value: "330", label: ["more in review", "on a local LLM"] },
    ],
    tech: "OCR · Policy research · Data design",
    caseStudyUrl: "#",
    live: { label: "Open the live tracker", href: "https://policy.urbanindigenouscollective.org" },
    mark: 2,
    markScale: 1.35,
  },
];
