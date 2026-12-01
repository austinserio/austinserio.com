// Placeholders stay placeholders until Austin fills them in.
/**
 * The contact address, kept in pieces so it never appears whole in the page's HTML: the
 * "Email me" link puts it together in the browser (components/EmailBlock), out of reach of
 * crawlers harvesting addresses.
 */
export const EMAIL_PARTS = ["austin.c.serio", "gmail.com"] as const;
export const LINKEDIN_URL = "https://www.linkedin.com/in/austinserio";
export const RESUME_URL = "/Austin-Serio-Resume.pdf";
export const GITHUB_URL = "https://github.com/austinserio";

export const INTRO =
  "The iPhone made me want to be a designer. I wanted to build solutions to everyday problems that feel like magic. I shipped my first Android ROM in 2011 and my first Bootstrap website in 2013. Here are three products I've designed and built end to end.";

/** Section ids in walk order; the index is the stop number. */
export const SECTIONS = [
  { id: "top", label: "Landing", accent: "var(--color-accent-gold)" },
  { id: "path", label: "The path", accent: "var(--color-accent-gold)" },
  { id: "stop-1", label: "ShockTalk", accent: "var(--color-accent-gold)" },
  { id: "stop-2", label: "WocconWaker", accent: "var(--color-accent-blue)" },
  { id: "stop-3", label: "MMIP Policy Analyzer", accent: "var(--color-accent-teal)" },
  { id: "rest", label: "The resting place", accent: "var(--color-accent-gold)" },
] as const;
