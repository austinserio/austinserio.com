import type { CaseStudy } from "@/data/caseStudies";
import LaptopFrame from "./LaptopFrame";
import { Rule, glow } from "./parts";

/**
 * Where the design came from, in three levels:
 * 1. a heading and one line on the habit (start from the best examples);
 * 2. the favorite reference beside what shipped, large, with what was kept and what changed under each;
 * 3. the other references, small and quiet, as a row.
 * Only "mine" and "what I changed" take the accent.
 */
export default function Inspiration({ data }: { data: NonNullable<CaseStudy["inspiration"]> }) {
  const { featured } = data;
  return (
    <section id="inspiration" aria-label="Inspiration" className="pt-44 compact:pt-[280px]">
      <Rule className="hidden compact:block" />
      <div className="compact:pt-10">
        <p className="t-eyebrow text-text-tertiary">Inspiration</p>
        <div className="mt-6 compact:mt-8 compact:flex compact:items-end compact:justify-between compact:gap-16">
          <h2 className="m-0 max-w-[560px] font-display text-[34px] leading-[1.1] font-semibold tracking-[-0.025em] compact:text-[44px]">{data.heading}</h2>
          <p className="t-body-lg mt-6 max-w-[480px] leading-[1.7] text-text-secondary compact:mt-0">{data.intro}</p>
        </div>

        {/* the favorite beside what shipped */}
        <div className="mt-16 flex flex-col gap-14 compact:mt-24 compact:flex-row compact:gap-12">
          {(["reference", "mine"] as const).map((side) => {
            const v = featured[side];
            const mine = side === "mine";
            return (
              <figure key={side} className="m-0 flex-1">
                <LaptopFrame src={v.src} alt={v.label} focus={v.focus} ratio={v.ratio} glow={glow(mine ? 0.45 : 0.18)} />
                <figcaption className={`t-cue mt-6 text-center ${mine ? "text-accent-gold" : "text-text-tertiary"}`}>{v.label}</figcaption>
                <div className="mx-auto mt-10 max-w-[460px] compact:mt-12">
                  <p className={`t-eyebrow m-0 ${mine ? "text-accent-gold" : "text-text-tertiary"}`}>{mine ? "What I changed" : "What I kept"}</p>
                  <p className="m-0 mt-4 font-body text-[16px] leading-[1.7] text-text-secondary">{mine ? featured.changed : featured.kept}</p>
                </div>
              </figure>
            );
          })}
        </div>

        {/* the rest, smaller */}
        <div className="mt-28 compact:mt-[200px]">
          <p className="t-eyebrow m-0 text-text-tertiary">Also studied</p>
          <ul className="m-0 mt-10 grid list-none grid-cols-1 gap-x-8 gap-y-14 p-0 tablet:grid-cols-2 wide:grid-cols-4">
            {data.items.map((it) => (
              <li key={it.src} className="m-0">
                <LaptopFrame src={it.src} alt={`${it.name}: a reference`} focus={it.focus} ratio={it.ratio} glow={glow(0.1)} />
                <p className="t-cue m-0 mt-5 text-text-tertiary">{it.name}</p>
                <p className="m-0 mt-2 max-w-[340px] font-body text-[15px] leading-[1.6] text-text-secondary">{it.took}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
