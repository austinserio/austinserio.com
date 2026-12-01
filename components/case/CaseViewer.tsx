import { pad, type CaseStudy, type Visual } from "@/data/caseStudies";
import LaptopFrame from "./LaptopFrame";
import Inspiration from "./Inspiration";
import PageLink from "../PageLink";
import PhoneFrame from "../PhoneFrame";
import Stat from "../Stat";
import { Sketch } from "./CaseShell";
import CompareSlider from "./CompareSlider";
import { GlassAnatomy, GlassPhone } from "./GlassSpecimen";
import PrototypeButton, { type Prototype } from "./PrototypeButton";
import { BackLink, CaptionScrim, Connector, GUTTER, PhonePair, Render, Rule, Slot, frontScreen, glow, hasIsland, videoSrc } from "./parts";

/*
 * One case study (boards "Final · viewer", desktop and phone). Sections in order: overview,
 * outcome, the story, before / after, key decisions, process, next. Parts with no content yet
 * are left out, along with their node on the reading path.
 */

type Props = { study: CaseStudy; projectName: string; total: number; next: CaseStudy; pickerHref: string | null; walkHref: string };

/** the viewer's parts that have a node on the reading path, in order */
export function viewerSections(study: CaseStudy) {
  return [
    { id: "overview", label: "Overview" },
    { id: "outcome", label: "Outcome" },
    study.moments.length ? { id: "story", label: "The story" } : null,
    study.inspiration ? { id: "inspiration", label: "Inspiration" } : null,
    study.decisions.length ? { id: "decisions", label: "Key decisions" } : null,
    study.process.sketchToShipped || study.process.notebook.length || study.process.intro ? { id: "process", label: "Process" } : null,
    { id: "next", label: "Next" },
  ].filter((s): s is { id: string; label: string } => s !== null);
}

const MONO_LABEL = "t-cue m-0 text-text-tertiary";
const EYEBROW_MUTED = "t-eyebrow text-text-tertiary";
const oneLine = (s: string) => s.replace(/\n/g, " ");
/** Copy split into paragraphs at blank lines. */
const paras = (s: string) => s.split("\n\n");

export default function CaseViewer({ study, projectName, total, next, pickerHref, walkHref }: Props) {
  const of = `${pad(study.index)} / ${pad(total)}`;
  const sketchCaption = (name: string) =>
    study.process.notebook.find((n) => n.name === name)?.caption ??
    (study.process.sketchToShipped?.sketch === name ? study.process.sketchToShipped.sketchLabel : name);
  const hasProcess = viewerSections(study).some((s) => s.id === "process");
  const laptopHero = study.hero.kind === "laptop";

  return (
    <div className={`mx-auto box-border max-w-[1280px] overflow-x-clip px-(--gutter) compact:overflow-x-visible compact:pr-[88px] compact:pl-16 laptop:pl-10 ${GUTTER}`}>
      {/* 1. Overview */}
      <section id="overview" aria-label="Overview" className="relative box-border pt-[116px] compact:flex compact:min-h-svh compact:flex-col compact:pt-28 compact:pb-16">
        <div className={`hidden flex-1 items-center compact:flex ${study.hero.kind === "laptop" ? "gap-24 laptop:gap-32" : "gap-20"}`}>
          <div className="flex-[0_1_560px]">
            {/* desktop: always a way back, to the studies list when there is one, else to the project's
                stop on the walk. It travels with the title block, so it is always 80px above the eyebrow. */}
            <div className="enter mb-20">
              <BackLink href={pickerHref ?? walkHref}>{pickerHref ? `All ${projectName} studies` : "Back to the walk"}</BackLink>
            </div>
            <p className="t-eyebrow enter text-accent-gold" style={{ "--i": 1 } as React.CSSProperties}>
              {projectName} · Case study {of}
            </p>
            <h1 className="t-hero enter mt-7 text-[52px] wide:text-[62px] laptop:text-[72px]" style={{ "--i": 2 } as React.CSSProperties}>{study.title}</h1>
            {paras(study.deck).map((para, k) => (
              <p key={k} className={`enter ${k ? "mt-5" : "mt-8"} max-w-[520px] font-display text-[19px] leading-[1.5] font-light tracking-[-0.01em] text-text-secondary wide:text-[21px] laptop:text-[24px] laptop:leading-[1.4]`} style={{ "--i": 3 } as React.CSSProperties}>{para}</p>
            ))}
            <Meta study={study} cols={4} className="enter mt-12" i={4} />
          </div>
          <div data-dev={2} className="enter flex flex-[1_1_0] justify-center" style={{ "--i": 3 } as React.CSSProperties}>
            <PhonePair visual={study.hero} />
          </div>
        </div>
        {/* phone: the whole front phone, then the eyebrow that is also the way back */}
        <div className="compact:hidden">
          {/* a laptop is short and wide: it gets clear room above and below, more on tablets */}
          <div className={`enter flex justify-center ${laptopHero ? "mt-10 tablet:mt-16" : ""}`}>
            <HeroPhone visual={study.hero} />
          </div>
          <BackLink href={pickerHref ?? walkHref} gold className={`enter ${laptopHero ? "mt-20 tablet:mt-28" : "mt-9"}`} style={{ "--i": 1 } as React.CSSProperties}>
            {projectName} · {of}
          </BackLink>
          <h1 className="t-hero enter mt-3 text-[44px]" style={{ "--i": 2 } as React.CSSProperties}>{study.title}</h1>
          {paras(study.deck).map((para, k) => (
            <p key={k} className={`enter ${k ? "mt-4" : "mt-6"} font-display text-[20px] leading-[1.4] font-light text-text-secondary`} style={{ "--i": 3 } as React.CSSProperties}>{para}</p>
          ))}
          <Meta study={study} cols={2} className="enter mt-10" i={4} />
        </div>
      </section>

      {/* 2. Outcome */}
      <section id="outcome" aria-label="Outcome" className="pt-24 compact:pt-16">
        <div className="hidden compact:block">
          <Rule />
          <div className="flex gap-20 pt-10">
            <p className={`${EYEBROW_MUTED} flex-[0_0_200px]`}>Outcome</p>
            <div className={`grid flex-1 ${study.outcome.length === 4 ? "grid-cols-4 gap-10" : "grid-cols-3 gap-12"}`}>
              {study.outcome.map((o) => (
                <Stat key={o.value + o.label} value={o.value} label={o.label.split("\n")} className="text-[44px] text-accent-gold" labelClassName="mt-2.5" />
              ))}
            </div>
          </div>
        </div>
        <div className="compact:hidden">
          <p className={EYEBROW_MUTED}>Outcome</p>
          <div className="mt-6">
            {study.outcome.map((o, j) => (
              <div key={o.value + o.label} className={`flex items-baseline gap-4 ${j ? "mt-6" : ""}`}>
                <span className="w-[92px] flex-none font-mono text-[28px] leading-none font-medium tracking-[-0.02em] text-accent-gold">{o.value}</span>
                <span className="font-body text-[15px] leading-[1.45] text-text-secondary">{oneLine(o.label)}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. The story: moments, alternating sides */}
      {study.moments.length ? (
        <section id="story" aria-label="The story" className="pt-32 compact:pt-[200px]">
          {study.moments.map((m, j) => (
            <div key={m.label}>
              {/* text beside text needs more air than text beside a picture: a script visual gets a wider gap */}
              <div className={`hidden items-center compact:flex ${m.visual.kind === "script" ? "gap-20 laptop:gap-40" : m.visual.kind === "image" ? "gap-16 laptop:gap-32" : "gap-12 laptop:gap-24"} ${j ? "mt-60" : ""} ${j % 2 ? "flex-row-reverse justify-end" : ""}`}>
                <div className="min-w-0 flex-[0_1_720px]">
                  <MomentVisual visual={m.visual} />
                  <VisualNote visual={m.visual} caption={m.caption} prototype={m.prototype?.placement === "heading" ? undefined : m.prototype} />
                </div>
                <div className="flex-[0_0_340px] laptop:flex-[0_1_380px]">
                  <Caption n={j + 1} label={m.label} heading={m.heading} body={m.body} action={m.prototype?.placement === "heading" ? <PrototypeButton {...m.prototype} /> : undefined} />
                </div>
              </div>
              <div className={`compact:hidden ${j ? "mt-40" : ""}`}>
                <MomentVisual visual={m.visual} phone />
                <VisualNote visual={m.visual} caption={m.caption} prototype={m.prototype?.placement === "heading" ? undefined : m.prototype} phone />
                <div className={m.visual.kind === "phones" && !m.caption ? "mt-6" : m.visual.kind === "script" ? "mt-14" : "mt-10"}>
                  <Caption n={j + 1} label={m.label} heading={m.heading} body={m.body} action={m.prototype?.placement === "heading" ? <PrototypeButton {...m.prototype} /> : undefined} phone />
                </div>
              </div>
            </div>
          ))}
        </section>
      ) : null}

      {/* 3b. Inspiration: the references, then the favorite beside what shipped */}
      {study.inspiration ? <Inspiration data={study.inspiration} /> : null}

      {/* 4. Before / after */}
      {study.beforeAfter ? (
        <section aria-label="Before and after" className="pt-44 compact:pt-[280px]">
          <p className={EYEBROW_MUTED}>Before / after</p>
          {study.beforeAfter.compare ? (
            <div className={`mt-8 compact:mt-6 ${study.beforeAfter.compare.device ? "mx-auto max-w-[980px] compact:mt-12" : ""}`}>
              <CompareSlider pairs={study.beforeAfter.compare.pairs} beforeLabel={study.beforeAfter.compare.beforeLabel} afterLabel={study.beforeAfter.compare.afterLabel} alt={study.beforeAfter.compare.alt} device={study.beforeAfter.compare.device} />
            </div>
          ) : (
          <div className={`mt-8 flex gap-4 compact:mt-6 compact:gap-8 ${study.beforeAfter.before.kind === "laptop" ? "flex-col gap-12 compact:flex-row" : ""}`}>
            {(["before", "after"] as const).map((side) => {
              const v = study.beforeAfter![side];
              return (
                <figure key={side} className={`m-0 ${v.kind === "image" && v.src ? "flex-[1.7]" : "flex-1"}`}>
                  {v.kind === "laptop" ? (
                    <div className="flex items-center justify-center compact:h-[480px]">
                      <div className="w-full max-w-[640px]">
                        <LaptopFrame src={v.src} alt={v.alt} label={v.label} focus={v.focus} ratio={v.ratio} glow={glow(side === "after" ? 0.45 : 0.2)} />
                      </div>
                    </div>
                  ) : v.kind === "image" && v.src ? (
                    <div className="flex items-center justify-center compact:h-[480px]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={v.src} alt={v.alt} className="block h-auto w-full max-w-[640px] rounded-[14px] border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.5)]" />
                    </div>
                  ) : (
                    <>
                      <div className="hidden h-[480px] items-center justify-center compact:flex">
                        <PhoneVisual visual={v} width={233} slotHeight={480} slotRadius={38} glowAlpha={0.45} />
                      </div>
                      <div className="flex justify-center compact:hidden">
                        <PhoneVisual visual={v} width={132} slotHeight={272} slotRadius={22} slotFont={11} glowAlpha={0.45} phone />
                      </div>
                    </>
                  )}
                  <figcaption className={`t-cue mt-[14px] text-center compact:mt-5 ${side === "after" ? "text-accent-gold" : "text-text-tertiary"}`}>
                    {side === "before" ? "Before" : "After"}
                  </figcaption>
                </figure>
              );
            })}
          </div>
          )}
          {study.beforeAfter.compare ? (
            // a slider has no text beside either side, so its one caption is centred under it, heavier, with room above
            <p className="mx-auto mt-12 max-w-[640px] text-center font-display text-[19px] leading-[1.55] font-medium text-white/90 compact:mt-16 compact:text-[21px]">{study.beforeAfter.caption}</p>
          ) : (
            <p className="t-body-lg mt-6 hidden max-w-[620px] text-text-secondary compact:block">{study.beforeAfter.caption}</p>
          )}
        </section>
      ) : null}

      {/* 5. Key decisions */}
      {study.decisions.length ? (
        <section id="decisions" aria-label="Key decisions" className="pt-44 compact:pt-[280px]">
          <div className="hidden compact:block">
            <Rule />
            <div className="pt-10">
              <p className={EYEBROW_MUTED}>Key decisions</p>
              {study.decisions.some((d) => d.visual) ? (
                // Each decision beside its evidence: text always left, the proof right, one steady rhythm.
                <ol className="m-0 mt-20 p-0">
                  {study.decisions.map((d, j) => (
                    <li key={d.heading} className={`flex list-none items-center ${decisionGap(d.visual)} ${j ? "mt-[200px]" : ""}`}>
                      <div className="flex-[0_0_340px] laptop:flex-[0_0_380px]">
                        <DecisionText d={d} j={j} />
                      </div>
                      <div className="min-w-0 flex-1">
                        {d.visual ? (
                          <>
                            <DecisionVisual visual={d.visual} />
                            <VisualNote visual={d.visual} caption={d.caption} />
                          </>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <ol className="m-0 mt-12 grid grid-cols-3 gap-16 p-0 laptop:gap-20">
                  {study.decisions.map((d, j) => (
                    <li key={d.heading} className="max-w-[380px] list-none">
                      <DecisionText d={d} j={j} />
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
          <div className="compact:hidden">
            <p className={EYEBROW_MUTED}>Key decisions</p>
            <ol className="m-0 mt-8 p-0">
              {study.decisions.map((d, j) => (
                <li key={d.heading} className={`list-none ${j ? (d.visual || study.decisions[j - 1].visual ? "mt-[112px]" : "mt-12") : ""}`}>
                  <div className="flex gap-4">
                    <p className="m-0 mt-[3px] w-6 flex-none font-mono text-[13px] font-medium text-accent-gold">{pad(j + 1)}</p>
                    <div>
                      <h3 className="m-0 font-display text-[21px] leading-[1.2] font-semibold tracking-[-0.015em]">{d.heading}</h3>
                      {paras(d.body).map((para, k) => (
                        <p key={k} className={`${k ? "mt-3" : "mt-4"} font-body text-[16px] leading-[1.7] text-text-secondary`}>{para}</p>
                      ))}
                    </div>
                  </div>
                  {d.visual ? (
                    <div className="mt-10">
                      <DecisionVisual visual={d.visual} phone />
                      <VisualNote visual={d.visual} caption={d.caption} phone />
                    </div>
                  ) : null}
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}

      {/* 6. Process: sketch → shipped, then the notebook */}
      {hasProcess ? (
        <section id="process" aria-label="Process" className="pt-44 compact:pt-[280px]">
          <div className="hidden compact:block">
            <Rule />
            <div className="flex gap-20 pt-10">
              <p className={`${EYEBROW_MUTED} flex-[0_0_200px]`}>Process</p>
              <p className="m-0 max-w-[620px] font-display text-[24px] leading-[1.4] font-light tracking-[-0.01em] text-text-secondary">{study.process.intro}</p>
            </div>
            {study.process.timeline?.length ? (
              <div className="mt-16 pl-[280px]">
                <Timeline steps={study.process.timeline} />
              </div>
            ) : null}
            {study.process.sketchToShipped ? (
              <div className="mt-28 flex items-center justify-center gap-12">
                <figure className="m-0">
                  <Sketch name={study.process.sketchToShipped.sketch} caption={study.process.sketchToShipped.sketchLabel} width={330} height={540} />
                  <figcaption className="t-cue mt-5 text-center text-text-tertiary">Sketch · {study.process.sketchToShipped.sketchLabel}</figcaption>
                </figure>
                <Connector width={160} />
                <figure className="m-0">
                  <PhoneVisual visual={study.process.sketchToShipped.shipped} width={264} glowAlpha={0.45} />
                  <figcaption className="t-cue mt-5 text-center text-accent-gold">Shipped · {study.process.sketchToShipped.shippedLabel}</figcaption>
                </figure>
              </div>
            ) : null}
            {study.process.notebook.length ? (
              // A short notebook (three pages or fewer) is a centred row of fixed pages, so two pages don't stretch across an empty path.
              <div className="mt-[200px]">
                {(() => {
                  const few = study.process.notebook.length <= 3;
                  return (
                    <div className={`relative ${few ? "mx-auto w-fit" : ""}`}>
                      <p className={`t-cue m-0 mb-8 text-text-tertiary ${few ? "text-center" : ""}`}>From the notebook · select a page to see the paper</p>
                      <span aria-hidden="true" className="absolute top-[384px] right-0 left-0 h-px bg-[repeating-linear-gradient(to_right,rgba(255,255,255,0.38)_0_3px,rgba(255,255,255,0)_3px_9px)]" />
                      <ol className={`relative m-0 flex p-0 ${few ? "gap-24" : "gap-12"}`}>
                        {study.process.notebook.map((n, j) => (
                          <li key={n.name} className={`min-w-0 list-none ${few ? "w-[320px] flex-none" : "flex-[1_1_0]"}`}>
                            <Sketch name={n.name} caption={n.caption} width="100%" height={300} left />
                            <div className="relative mt-6 h-6">
                              <span className="absolute top-1/2 left-0 -mt-[4.5px] size-[9px] rounded-pill bg-accent-gold shadow-[0_0_8px_var(--color-accent-gold)]" />
                            </div>
                            <p className="t-cue mt-1.5 text-text-secondary">
                              {pad(j + 1)} · {n.caption}
                            </p>
                          </li>
                        ))}
                      </ol>
                    </div>
                  );
                })()}
              </div>
            ) : null}
          </div>
          <div className="compact:hidden">
            <p className={EYEBROW_MUTED}>Process</p>
            <p className="mt-[14px] font-display text-[20px] leading-[1.4] font-light text-text-secondary">{study.process.intro}</p>
            {study.process.timeline?.length ? (
              <div className="mt-10">
                <Timeline steps={study.process.timeline} phone />
              </div>
            ) : null}
            {study.process.sketchToShipped ? (
              <div className="mt-14 flex items-center justify-between">
                <figure className="m-0">
                  <Sketch name={study.process.sketchToShipped.sketch} caption={study.process.sketchToShipped.sketchLabel} width={140} height={230} />
                  <figcaption className="t-cue mt-[14px] text-center text-text-tertiary">Sketch</figcaption>
                </figure>
                <Connector width={36} />
                <figure className="m-0">
                  <PhoneVisual visual={study.process.sketchToShipped.shipped} width={124} glowAlpha={0.45} phone />
                  <figcaption className="t-cue mt-[14px] text-center text-accent-gold">Shipped</figcaption>
                </figure>
              </div>
            ) : null}
            {study.process.notebook.length ? (
              <>
                <p className="t-cue mt-24 text-text-tertiary">From the notebook · tap to see the paper</p>
                <ol className="no-scrollbar -mx-(--gutter) mt-5 flex snap-x snap-mandatory scroll-px-(--gutter) gap-7 overflow-x-auto px-(--gutter)">
                  {study.process.notebook.map((n, j) => (
                    <li key={n.name} className="w-[200px] flex-none snap-start list-none">
                      <Sketch name={n.name} caption={n.caption} width={200} height={260} left />
                      <p className="t-cue mt-[14px] text-text-secondary">
                        {pad(j + 1)} · {n.caption}
                      </p>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* 7. Next */}
      <section id="next" aria-label="What's next" className="pt-44 pb-[72px] compact:pt-[280px] compact:pb-[120px]">
        <p className="m-0 font-display text-[26px] leading-[1.35] font-light tracking-[-0.01em] compact:max-w-[860px] compact:text-[40px] compact:leading-[1.3] compact:tracking-[-0.02em]">
          {study.closing}
        </p>
        <div className="hidden compact:block">
          <Rule className="mt-24" />
          <div className="flex items-center justify-between gap-12 pt-10">
            <BackLink href={walkHref}>Back to the walk</BackLink>
            <PageLink
              href={`/work/${next.project}/${next.slug}`}
              className={`group flex items-center ${next.pickerVisual.kind === "laptop" ? "gap-16" : "gap-8"} text-white no-underline focus-visible:rounded-[22px] focus-visible:outline-offset-[6px] focus-visible:outline-white`}
            >
              <div className="text-right">
                <p className={MONO_LABEL}>Next · {pad(next.index)} / {pad(total)}</p>
                <p className="mt-2.5 font-display text-[40px] leading-none font-semibold tracking-[-0.03em]">
                  {next.title} <NextArrow />
                </p>
              </div>
              <FadingPhone visual={next.pickerVisual} width={100} boxClass="h-[150px] w-[140px]" />
            </PageLink>
          </div>
        </div>
        <div className="compact:hidden">
          <PageLink
            href={`/work/${next.project}/${next.slug}`}
            className="group mt-28 block text-white no-underline focus-visible:rounded-[22px] focus-visible:outline-offset-[6px] focus-visible:outline-white"
          >
            <FadingPhone visual={next.pickerVisual} width={120} boxClass="h-[180px]" />
            <p className={`${MONO_LABEL} ${next.pickerVisual.kind === "laptop" ? "mt-10" : "mt-[18px]"}`}>Next · {pad(next.index)} / {pad(total)}</p>
            <p className="mt-2 font-display text-[30px] leading-[1.05] font-semibold tracking-[-0.03em]">
              {next.title} <NextArrow />
            </p>
          </PageLink>
          <BackLink href={walkHref} className="mt-8">
            Back to the walk
          </BackLink>
        </div>
      </section>
    </div>
  );
}

function NextArrow() {
  return (
    <span aria-hidden="true" className="inline-block [font-family:Outfit,sans-serif] text-accent-gold transition-transform duration-300 ease-enter group-hover:translate-x-[5px] motion-reduce:transition-none">
      →
    </span>
  );
}

/** Role · Timeline · Team · Tools, with a rule above. */
function Meta({ study, cols, className, i }: { study: CaseStudy; cols: 2 | 4; className: string; i?: number }) {
  const role = ["Role", study.meta.role], timeline = ["Timeline", study.meta.timeline], team = ["Team", study.meta.team], tools = ["Tools", study.meta.tools];
  // on phones the team line, usually the longest, gets its own full-width row at the end
  const rows = cols === 4 ? [role, timeline, team, tools] : [role, timeline, tools, team];
  return (
    <div className={className} style={i === undefined ? undefined : ({ "--i": i } as React.CSSProperties)}>
      <dl className={`m-0 grid border-t border-[rgba(255,255,255,0.14)] pt-7 ${cols === 4 ? "max-w-[520px] grid-cols-2 gap-x-10 gap-y-7" : "grid-cols-2 gap-x-4 gap-y-7"}`}>
        {rows.map(([dt, dd]) => (
          <div key={dt} className={cols === 2 && dt === "Team" ? "col-span-2" : undefined}>
            <dt className="t-cue text-text-tertiary">{dt}</dt>
            <dd className="mt-2 ml-0 font-body text-[15px] leading-[1.4] text-text-secondary">{dd}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** The phone hero: the whole front phone, upright, 200px wide. */
function HeroPhone({ visual }: { visual: Visual }) {
  if (visual.kind === "glass") return <GlassPhone width={200} alt={visual.alt} />;
  const screen = frontScreen(visual);
  if (visual.kind === "render") return <Render src={visual.src} alt={visual.alt} height={405} />;
  if (visual.kind === "laptop") return <div className="w-[calc(100vw-2*var(--gutter))] max-w-[380px] tablet:max-w-[520px]"><LaptopFrame src={visual.src} alt={visual.alt} label={visual.label} focus={visual.focus} ratio={visual.ratio} glow={glow(0.4)} /></div>;
  if (visual.kind === "image") return <Slot src={visual.src} alt={visual.alt} label={visual.shortLabel ?? visual.label} height={240} radius={20} />;
  return <PhoneFrame width={200} src={screen} alt={visual.alt} glow={glow(0.4)} glare={false} video={videoSrc(visual)} island={hasIsland(visual)} />;
}

/** A moment's caption: gold label, heading, a sentence or two, on its own soft scrim. */
function Caption({ n, label, heading, body, action, phone = false }: { n: number; label: string; heading: string; body: string; action?: React.ReactNode; phone?: boolean }) {
  return (
    <div className="relative">
      <CaptionScrim />
      <p className="t-eyebrow text-accent-gold">
        {pad(n)} — {label}
      </p>
      {phone ? (
        <>
          <h3 className="mt-3 font-display text-[26px] leading-[1.15] font-semibold tracking-[-0.02em]">{heading}</h3>
          {body.split("\n\n").map((para, k) => (
            <p key={k} className={`mt-4 font-body text-[16px] leading-[1.7] text-text-secondary`}>{para}</p>
          ))}
          {action ? <div className="mt-12">{action}</div> : null}
        </>
      ) : (
        <>
          <h3 className="mt-4 font-display text-[32px] leading-[1.15] font-semibold tracking-[-0.02em]">{heading}</h3>
          {body.split("\n\n").map((para, k) => (
            <p key={k} className={`t-body-lg ${k ? "mt-5" : "mt-6"} leading-[1.7] text-text-secondary`}>{para}</p>
          ))}
          {/* an action closes the text column, after the last paragraph, with room above it */}
          {action ? <div className="mt-14">{action}</div> : null}
        </>
      )}
    </div>
  );
}

/** A moment's visual: a 720 × 480 area on desktop; on phones a 240px slot or a swipe row of phones. */
/** Dated steps on a dotted vertical path with gold dots, the notebook's path turned on its side. */
function Timeline({ steps, phone = false }: { steps: { date: string; title: string; detail: string; link?: { label: string; href: string } }[]; phone?: boolean }) {
  return (
    <ol className="relative m-0 max-w-[720px] list-none p-0">
      <span
        aria-hidden="true"
        className="absolute top-2 bottom-2 left-[4px] w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.38)_0_3px,rgba(255,255,255,0)_3px_9px)]"
      />
      {steps.map((st, j) => (
        <li key={st.date + st.title} className={`relative pl-9 ${j ? (phone ? "mt-10" : "mt-14") : ""}`}>
          <span aria-hidden="true" className="absolute top-[3px] left-0 size-[9px] rounded-pill bg-accent-gold shadow-[0_0_8px_var(--color-accent-gold)]" />
          <p className="t-cue m-0 text-accent-gold">{st.date}</p>
          <h3 className={`m-0 mt-2.5 font-display font-semibold tracking-[-0.01em] ${phone ? "text-[19px]" : "text-[22px]"} leading-[1.25]`}>{st.title}</h3>
          <p className={`m-0 mt-2.5 max-w-[600px] font-body ${phone ? "text-[16px]" : "text-[17px]"} leading-[1.7] text-text-secondary`}>{st.detail}</p>
          {st.link ? (
            <a
              href={st.link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group t-eyebrow mt-3 inline-flex min-h-11 items-center gap-2 text-accent-gold no-underline"
            >
              {st.link.label}
              <span aria-hidden="true" className="[font-family:ui-monospace,monospace] transition-transform duration-300 ease-enter group-hover:translate-x-1 motion-reduce:transition-none">
                ↗
              </span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

/** What a moment's visual is, in a line under it, and the way into a clickable original. Centred under device visuals. */
function DecisionText({ d, j }: { d: CaseStudy["decisions"][number]; j: number }) {
  return (
    <>
      <p className="m-0 font-mono text-[13px] font-medium tracking-[0.04em] text-accent-gold">{pad(j + 1)}</p>
      <h3 className="mt-4 font-display text-[24px] leading-[1.2] font-semibold tracking-[-0.015em]">{d.heading}</h3>
      {paras(d.body).map((para, k) => (
        <p key={k} className={`t-body ${k ? "mt-4" : "mt-5"} leading-[1.7] text-text-secondary`}>{para}</p>
      ))}
    </>
  );
}

/** Text beside a decision's visual: text beside text (a script) gets double the gap; a phone that sits at the visual's near edge gets more room too. */
function decisionGap(v?: Visual) {
  if (v?.kind === "script") return "gap-20 laptop:gap-40";
  if (v?.kind === "desktop" && v.phone) return "gap-20 laptop:gap-32";
  return "gap-16 laptop:gap-24";
}

/** A decision's evidence. A desktop screenshot with a phone in front reads as one picture: the organizer's side behind, the member's in front. */
function DecisionVisual({ visual, phone = false }: { visual: Visual; phone?: boolean }) {
  if (visual.kind === "desktop") {
    const shot = (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={visual.src} alt={visual.alt} className={`block h-auto rounded-[14px] border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.5)] ${phone ? "ml-auto w-[88%]" : "absolute top-0 right-0 w-[84%]"}`} />
    );
    return phone ? (
      <div className="relative pb-[150px]">
        {shot}
        {visual.phone ? (
          <div className="absolute bottom-0 left-0">
            <PhoneFrame width={128} src={visual.phone} alt={visual.phoneAlt ?? ""} glow={glow(0.4)} glare={false} />
          </div>
        ) : null}
      </div>
    ) : (
      <div className="relative h-[480px] w-full">
        {shot}
        {visual.phone ? (
          <div className="absolute bottom-0 left-0">
            <PhoneFrame width={196} src={visual.phone} alt={visual.phoneAlt ?? ""} glow={glow(0.4)} glare={false} />
          </div>
        ) : null}
      </div>
    );
  }
  return <MomentVisual visual={visual} phone={phone} />;
}

function VisualNote({ visual, caption, prototype, phone = false }: { visual: Visual; caption?: string; prototype?: Prototype; phone?: boolean }) {
  if (!caption && !prototype) return null;
  const centred = !phone && (visual.kind === "video" || visual.kind === "render" || visual.kind === "phones" || visual.kind === "phone" || visual.kind === "desktop" || visual.kind === "laptop" || (visual.kind === "glass" && visual.view === "phone") || (visual.kind === "compare" && visual.device === "phone"));
  return (
    // a slider already has its before / after labels under it, so its caption sits further down
    <div className={`relative ${visual.kind === "compare" ? (phone ? "mt-8" : "mt-10") : phone ? "mt-5" : "mt-6"} ${centred ? "text-center" : ""}`}>
      {caption ? <p className="t-cue m-0 leading-[1.6] text-text-tertiary">{caption}</p> : null}
      {prototype ? <PrototypeButton {...prototype} /> : null}
    </div>
  );
}

/** A document set as live text, styled as the page it came from: a gold mono title, a mono line under it,
 *  then numbered items; the one that matters is gold, with its note. */
function ScriptVisual({ visual, phone }: { visual: Extract<Visual, { kind: "script" }>; phone: boolean }) {
  return (
    <div className={`relative ${phone ? "" : "flex min-h-[480px] items-center"}`}>
      <CaptionScrim />
      <div className="relative">
        <p className="t-eyebrow m-0 text-accent-gold">{visual.title}</p>
        <p className="m-0 mt-2 font-mono text-[12px] leading-[1.5] text-text-tertiary">{visual.subtitle}</p>
        <ol aria-label={visual.alt} className={`m-0 list-none p-0 ${phone ? "mt-7 flex flex-col gap-5" : "mt-8 flex flex-col gap-[18px]"}`}>
          {visual.items.map((it) => (
            <li key={it.n} className="flex gap-4">
              <span className={`w-6 flex-none pt-[0.2em] font-mono text-[12px] font-medium ${it.note ? "text-accent-gold" : "text-text-tertiary"}`}>{it.n}</span>
              <div>
                <p className={`m-0 font-display font-light ${phone ? "text-[16px]" : "text-[17px]"} leading-[1.5] ${it.note ? "text-accent-gold" : "text-text-secondary"}`}>{it.text}</p>
                {it.note ? <p className="m-0 mt-1.5 font-mono text-[11px] text-accent-gold">{it.note}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

function MomentVisual({ visual, phone = false }: { visual: Visual; phone?: boolean }) {
  if (visual.kind === "script") return <ScriptVisual visual={visual} phone={phone} />;
  if (visual.kind === "compare") {
    return (
      <div className={`flex w-full items-center ${phone ? "" : "min-h-[340px]"}`}>
        <CompareSlider pairs={visual.pairs} beforeLabel={visual.beforeLabel} afterLabel={visual.afterLabel} alt={visual.alt} device={visual.device} pending={visual.pending} phoneWidth={phone ? 220 : 280} />
      </div>
    );
  }
  if (visual.kind === "glass") {
    if (visual.view === "anatomy") return <GlassAnatomy alt={visual.alt} phone={phone} />;
    return (
      <div className={`flex w-full items-center justify-center ${phone ? "" : "h-[480px]"}`}>
        <GlassPhone width={phone ? 200 : 233} alt={visual.alt} />
      </div>
    );
  }
  if (visual.kind === "phones") {
    if (phone) {
      return (
        <div className="no-scrollbar -mx-(--gutter) flex snap-x snap-mandatory scroll-px-(--gutter) gap-5 overflow-x-auto px-(--gutter) pt-2 pb-6">
          {visual.screens.map((src, j) => (
            <div key={j} className="flex-none snap-start">
              {visual.bare && src ? <Render src={src} alt={visual.alt} height={340} /> : <PhoneFrame width={168} src={src} alt={src ? phoneAlt(src) : ""} placeholder={`[Screen ${j + 1}]`} glow={glow(src ? (j === 1 ? 0.4 : 0.3) : 0.25)} glare={false} />}
            </div>
          ))}
        </div>
      );
    }
    return (
      <div className="flex h-[480px] w-full items-center justify-center gap-10">
        {visual.screens.map((src, j) => (
          <div key={j} className={j === 1 ? "mt-14" : ""}>
            {visual.bare && src ? <Render src={src} alt={visual.alt} height={440} /> : <PhoneFrame width={196} src={src} alt={src ? phoneAlt(src) : ""} placeholder={`[Screen ${j + 1}]`} glow={glow(j === 1 ? 0.4 : 0.25)} glare={false} />}
          </div>
        ))}
      </div>
    );
  }
  if (visual.kind === "laptop") {
    return phone ? (
      <LaptopFrame src={visual.src} alt={visual.alt} label={visual.label} focus={visual.focus} ratio={visual.ratio} glow={glow(0.4)} />
    ) : (
      <div className="flex h-[480px] w-full items-center justify-center">
        <div className="w-full max-w-[720px]"><LaptopFrame src={visual.src} alt={visual.alt} label={visual.label} focus={visual.focus} ratio={visual.ratio} glow={glow(0.4)} /></div>
      </div>
    );
  }
  if (visual.kind === "image") {
    return phone ? (
      <Slot src={visual.src} alt={visual.alt} label={visual.shortLabel ?? visual.label} height={240} radius={20} />
    ) : (
      <Slot src={visual.src} alt={visual.alt} label={visual.label} height={480} radius={20} />
    );
  }
  if (visual.kind === "render") {
    return (
      <div className={`flex w-full items-center justify-center ${phone ? "" : "h-[480px]"}`}>
        <Render src={visual.src} alt={visual.alt} height={phone ? 340 : 470} />
      </div>
    );
  }
  if (visual.kind === "sketch") {
    // A notebook page in starlight; selecting it opens the paper, as in Process.
    return (
      <div className={`flex w-full items-center justify-center ${phone ? "" : "h-[480px]"}`}>
        <div className={phone ? "w-[260px]" : "w-[340px]"}>
          <Sketch name={visual.name} caption={visual.alt} width="100%" height={phone ? 320 : 460} />
        </div>
      </div>
    );
  }
  const screen = frontScreen(visual);
  return (
    <div className={`flex w-full items-center justify-center ${phone ? "" : "h-[480px]"}`}>
      <PhoneFrame width={phone ? 168 : 233} src={screen} alt={visual.alt} glow={glow(0.4)} glare={false} video={videoSrc(visual)} island={hasIsland(visual)} placeholder={visual.kind === "phone" ? visual.placeholder : undefined} screenRatio={visual.kind === "phone" && visual.android ? 9 / 20 : undefined} punchHole={visual.kind === "phone" && visual.android} />
    </div>
  );
}

/** A phone-sized visual: a phone, or a placeholder the size of one. */
function PhoneVisual({
  visual,
  width,
  slotHeight,
  slotRadius = 20,
  slotFont = 12,
  glowAlpha,
  phone = false,
}: {
  visual: Visual;
  width: number;
  slotHeight?: number;
  slotRadius?: number;
  slotFont?: number;
  glowAlpha: number;
  phone?: boolean;
}) {
  if (visual.kind === "render") return <Render src={visual.src} alt={visual.alt} height={Math.round((width * 2277) / 1125)} />;
  if (visual.kind === "image") {
    return (
      <Slot
        src={visual.src}
        alt={visual.alt}
        label={phone ? (visual.shortLabel ?? visual.label) : visual.label}
        width={width}
        height={slotHeight ?? Math.round((width * 545) / 264)}
        radius={slotRadius}
        fontSize={slotFont}
      />
    );
  }
  return <PhoneFrame width={width} src={frontScreen(visual)} alt={visual.alt} glow={glow(glowAlpha)} glare={false} video={videoSrc(visual)} island={hasIsland(visual)} />;
}

/** A small phone that fades out at the bottom: the next study's preview. */
function FadingPhone({ visual, width, boxClass }: { visual: Visual; width: number; boxClass: string }) {
  const screen = frontScreen(visual);
  const hover = "transition-[transform,filter] duration-700 ease-enter group-hover:-translate-y-2 group-hover:drop-shadow-[0_0_22px_color-mix(in_srgb,var(--color-accent-gold)_35%,transparent)] motion-reduce:transition-none motion-reduce:group-hover:translate-y-0";
  if (visual.kind === "laptop") {
    // a laptop is wide, not tall: shown whole (no fade), in its own box
    return (
      <div className={`relative flex-none ${hover}`} style={{ width: Math.round(width * 2.4) }}>
        <LaptopFrame src={visual.src} alt="" focus={visual.focus} ratio={visual.ratio} glow={glow(0.3)} />
      </div>
    );
  }

  return (
    <div className={`relative flex-none ${hover} ${boxClass}`}>
      <div className="fade-device">
        <div className="absolute top-20 left-1/2" style={{ marginLeft: -width / 2 }}>
          {visual.kind === "render" ? (
            <Render src={visual.src} alt="" height={Math.round((width * 2277) / 1125)} />
          ) : visual.kind === "image" ? (
            <Slot label="" width={width} height={Math.round((width * 545) / 264)} radius={Math.round((width * 46) / 264)} fontSize={10} />
          ) : (
            <PhoneFrame width={width} src={screen} alt="" glow={glow(0.3)} glare={false} />
          )}
        </div>
      </div>
    </div>
  );
}

/** "ShockTalk home screen" from /screens/shocktalk-home.jpg */
const phoneAlt = (src: string) => {
  const m = src.match(/\/screens\/([a-z]+)-(.+)\.jpg$/);
  return m ? `${m[1] === "shocktalk" ? "ShockTalk" : m[1]} ${m[2].replace(/-/g, " ")} screen` : "";
};
