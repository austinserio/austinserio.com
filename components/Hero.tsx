import { memo } from "react";
import Eyebrow from "./Eyebrow";
import ScrollCue from "./ScrollCue";
import { REVEAL, SECTION, revealStyle } from "./section";

const BUTTON = "t-button inline-flex min-h-12 items-center rounded-pill px-7 transition-shadow duration-300 ease-enter";

function Hero({ active, cue }: { active: boolean; cue: boolean }) {
  return (
    <section id="top" aria-label="Welcome" tabIndex={-1} className={`${SECTION} flex items-end`}>
      <ScrollCue shown={cue} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 size-full bg-[linear-gradient(to_top,rgba(4,6,14,0.78)_10%,rgba(4,6,14,0.45)_55%,rgba(4,6,14,0)_85%)] compact:h-[80%] compact:w-[70%] compact:bg-[radial-gradient(ellipse_70%_70%_at_10%_90%,rgba(4,6,14,0.6),rgba(4,6,14,0)_70%)]"
      />
      <div
        data-reveal
        className={`${REVEAL} relative mx-auto box-border w-full max-w-[1280px] px-6 pb-[22vh] compact:px-10 compact:pb-[33vh]`}
        style={revealStyle(active, 16)}
      >
        <div className="max-w-[700px]">
          <Eyebrow>Product designer &amp; engineer · Brooklyn</Eyebrow>
          <h1 className="t-hero text-[44px] max-[381px]:text-[38px] compact:text-[72px]">
            Follow the path of light <span className="font-light text-accent-gold">through the work</span>
          </h1>
          <p className="t-body-lg mt-6 max-w-[460px] text-text-secondary">I design and build products from research to production, across healthcare, language tech, and civic data.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#path" className={`${BUTTON} bg-white text-night-800 hover:shadow-[inset_0_0_0_1px_#fff]`}>Begin the walk</a>
            <a href="#rest" className={`${BUTTON} text-white shadow-[inset_0_0_0_1px_var(--color-outline)] hover:shadow-[inset_0_0_0_1px_#fff]`}>
              Skip to the end
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** re-renders only when its own props change, not on every step of the walk */
export default memo(Hero);
