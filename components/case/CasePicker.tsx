"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { pad, type CaseStudy } from "@/data/caseStudies";
import PageLink from "../PageLink";
import { BackLink, CaptionScrim, GUTTER, PhonePair } from "./parts";

/**
 * A project's studies (board "Final · picker"). Desktop: the list on the left, one device area
 * on the right, sitting on the band; hovering or focusing a row brings up its visual. Phone: the
 * list alone.
 */
export default function CasePicker({ name, intro, back, studies }: { name: string; intro: string; back: string; studies: CaseStudy[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className={`mx-auto box-border flex min-h-full max-w-[1280px] flex-col overflow-x-clip px-(--gutter) compact:overflow-x-visible ${GUTTER} pt-[84px] pb-16 compact:pt-[104px] compact:pr-10 compact:pl-16 laptop:pl-10`}>
      <BackLink href={back} className="enter self-start">Back to the walk</BackLink>
      {/* the title block always starts 80px under the back link, as on a study's own page */}
      <div className="mt-20 compact:flex compact:items-start compact:gap-12 laptop:gap-20">
        <div className="relative compact:flex-[0_1_460px] laptop:flex-[0_1_540px]">
          <CaptionScrim inset="-left-[120px] -right-[120px] -top-[100px] -bottom-[100px] hidden compact:block" />
          <p className="t-eyebrow enter text-accent-gold" style={{ "--i": 1 } as React.CSSProperties}>{name} · Case studies</p>
          <h1 className="t-title enter mt-[14px] text-[44px] compact:mt-4 compact:text-[52px] laptop:text-[60px]" style={{ "--i": 2 } as React.CSSProperties}>{name}</h1>
          <p className="t-body enter mt-4 leading-[1.6] text-text-secondary compact:mt-5 compact:max-w-[460px] compact:text-[17px]" style={{ "--i": 3 } as React.CSSProperties}>{intro}</p>
          <nav aria-label={`${name} case studies`} className="mt-12">
            {studies.map((s, j) => (
              <PageLink
                key={s.slug}
                href={`/work/${s.project}/${s.slug}`}
                onMouseEnter={() => setActive(j)}
                onFocus={() => setActive(j)}
                style={{ "--o": j === active ? 1 : 0.5, "--i": 4 + j } as React.CSSProperties}
                className="group enter grid grid-cols-[36px_1fr] items-baseline border-t border-[rgba(255,255,255,0.14)] py-7 text-white no-underline transition-opacity duration-500 ease-enter last:border-b focus-visible:rounded-[6px] focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none compact:grid-cols-[56px_1fr_32px] compact:py-[26px] compact:opacity-(--o)"
              >
                <span className="font-mono text-[13px] font-medium tracking-[0.04em] text-accent-gold">{pad(s.index)}</span>
                <span>
                  <span className="block font-display text-[24px] leading-[1.1] font-semibold tracking-[-0.02em] compact:text-[30px]">{s.title}</span>
                  <span className="mt-2 block font-body text-[15px] leading-[1.55] text-text-secondary compact:text-[16px]">{s.summary}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="hidden justify-self-end [font-family:Outfit,sans-serif] text-[18px] text-accent-gold transition-[transform,opacity] duration-300 ease-enter group-hover:translate-x-[5px] motion-reduce:transition-none compact:block"
                  style={{ opacity: j === active ? 1 : 0 }}
                >
                  →
                </span>
              </PageLink>
            ))}
          </nav>
        </div>
        {/* one device area, on the band, as tall as the screen allows and held in view while the list
            scrolls; each visual is scaled to fit it,
            phones never past their own size, a laptop up to half again larger. The list carries the meaning. */}
        <div aria-hidden="true" data-dev={2} className="enter sticky top-24 hidden h-[clamp(380px,calc(100svh_-_220px),700px)] min-w-0 flex-[1_1_0] self-start compact:block" style={{ "--i": 4 } as React.CSSProperties}>
          {studies.map((s, j) => (
            <div
              key={s.slug}
              className="absolute inset-0 transition-[opacity,transform] duration-700 ease-enter motion-reduce:transition-none"
              style={{ opacity: j === active ? 1 : 0, transform: `translateY(${j === active ? 0 : 14}px)` }}
            >
              {/* a laptop may use the page's right margin too: there is no reading path on this page */}
              <Fit max={s.pickerVisual.kind === "laptop" ? 1.5 : 1} bleed={s.pickerVisual.kind === "laptop"}>
                <PhonePair visual={s.pickerVisual} />
              </Fit>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Scales its content, at its natural size, to fit the box it sits in (never past `max`), centred. */
function Fit({ max, bleed = false, children }: { max: number; bleed?: boolean; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  useLayoutEffect(() => {
    const b = box.current, i = inner.current;
    if (!b || !i) return;
    const fit = () => {
      const iw = i.offsetWidth, ih = i.offsetHeight;
      // a little room is left for the devices' glow and the back phone's tilt
      if (iw && ih) setScale(Math.min(max, (b.clientWidth * 0.94) / iw, (b.clientHeight * 0.9) / ih));
    };
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    ro.observe(i);
    fit();
    return () => ro.disconnect();
  }, [max]);
  return (
    <div ref={box} className={`absolute inset-y-0 left-0 flex items-center justify-center ${bleed ? "-right-10" : "right-0"}`}>
      <div ref={inner} className="flex-none" style={{ transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
