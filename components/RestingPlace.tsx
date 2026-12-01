import { memo } from "react";
import { GITHUB_URL, LINKEDIN_URL, RESUME_URL } from "@/data/site";
import EmailBlock from "./EmailBlock";
import Eyebrow from "./Eyebrow";
import { SECTION, TITLE, vars } from "./section";

const QUIET = "group relative text-white after:absolute after:inset-x-0 after:-inset-y-[11px] after:content-['']";
const UNDERLINE = "border-b border-white/30 transition-colors duration-300 group-hover:border-white";
const REVISIT = ["ShockTalk", "WocconWaker", "MMIP"];

const Dot = ({ className }: { className: string }) => (
  <span aria-hidden="true" className={`opacity-50 ${className}`}>·</span>
);

function RestingPlace({ active, onHoverMark }: { active: boolean; onHoverMark: (index: number) => void }) {
  return (
    <section
      id="rest"
      aria-labelledby="rest-title"
      tabIndex={-1}
      className={`${SECTION} flex items-end justify-center pb-[18svh] compact:items-center compact:justify-end compact:pr-[7%] compact:pb-0 laptop:pr-[12%]`}
    >
      <div className="box-border w-full max-w-[520px] px-6 pt-24 pb-6 compact:max-w-[440px] laptop:max-w-[520px]">
        <div data-reveal className="stagger relative isolate" style={vars({ "--o": active ? 1 : 0 })}>
          <div aria-hidden="true" className="scrim-text -top-[130px] -right-[120px] -bottom-[130px] -left-[140px] bg-[radial-gradient(ellipse_50%_50%_at_40%_50%,rgba(4,6,14,0.6),rgba(4,6,14,0.3)_55%,rgba(4,6,14,0)_100%)] [mask-image:linear-gradient(to_right,transparent,#000_16%)]" />
          <Eyebrow>The resting place</Eyebrow>
          <h2 id="rest-title" className={TITLE}>Let&apos;s walk together</h2>
          <p className="t-body-lg mt-6 text-text-secondary">Open to product design and design-engineering roles in NYC.</p>
          <EmailBlock />
          <p className="mt-8 font-body text-[15px] leading-[1.6] text-text-secondary">
            <a href={LINKEDIN_URL} className={QUIET}><span className={UNDERLINE}>LinkedIn</span></a>
            <Dot className="mx-3.5" />
            <a href={RESUME_URL} className={QUIET}><span className={UNDERLINE}>Résumé</span></a>
            <Dot className="mx-3.5" />
            <a href={GITHUB_URL} className={QUIET}><span className={UNDERLINE}>GitHub</span></a>
          </p>
          {/* Hidden as in board T; it appears only when a keyboard user tabs into it. */}
          <p className="sr-only mt-8 font-body text-sm text-text-tertiary focus-within:not-sr-only">
            Revisit{" "}
            {REVISIT.map((name, n) => (
              <span key={name}>
                {n > 0 ? <Dot className="mx-2" /> : null}
                <a href={`#stop-${n + 1}`} className={QUIET} onFocus={() => onHoverMark(n)} onBlur={() => onHoverMark(-1)}>
                  <span className={UNDERLINE}>{name}</span>
                </a>
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}

/** re-renders only when its own props change, not on every step of the walk */
export default memo(RestingPlace);
