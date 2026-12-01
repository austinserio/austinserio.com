import type { Project } from "@/data/projects";

/** One accent per stop. Full class names so Tailwind can see them. */
export const ACCENT_TEXT: Record<Project["accent"], string> = {
  gold: "text-accent-gold",
  blue: "text-accent-blue",
  teal: "text-accent-teal",
};
