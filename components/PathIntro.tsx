import { memo } from "react";
import { INTRO } from "@/data/site";
import Eyebrow from "./Eyebrow";
import { REVEAL, SECTION, revealStyle } from "./section";

function PathIntro({ active }: { active: boolean }) {
  return (
    <section id="path" aria-label="The path" tabIndex={-1} className={`${SECTION} flex items-center justify-center px-6 pt-24 pb-10 text-center`}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_45%_35%_at_50%_52%,rgba(4,6,14,0.55),rgba(4,6,14,0)_100%)]" />
      <div data-reveal className={`${REVEAL} relative max-w-[640px]`} style={revealStyle(active)}>
        <Eyebrow>The path</Eyebrow>
        <p className="t-intro text-[22px] text-text-secondary compact:text-[28px]">{INTRO}</p>
      </div>
    </section>
  );
}

/** re-renders only when its own props change, not on every step of the walk */
export default memo(PathIntro);
