"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type UIEvent } from "react";
import Header, { type HeaderLinks } from "../Header";
import SidePath from "../SidePath";
import { useSky } from "../SkyStage";

/*
 * The frame of a case-study page: the walk's sky parked on the project's stop, a dark layer that
 * deepens as you read, the scrims, the header, a reading path, and the paper overlay for sketches.
 * The page's content scrolls inside `main`, as on the walk.
 */

const LINKS: HeaderLinks = { home: "/", work: "/#stop-1", contact: "/#rest" };

type Section = { id: string; label: string };
type Paper = { name: string; caption: string; from: HTMLElement | null };
const PaperContext = createContext<(paper: Paper) => void>(() => {});
export const useOpenPaper = () => useContext(PaperContext);

export default function CaseShell({
  park,
  accent = "gold",
  sections,
  children,
}: {
  /** the walk stop the sky rests on; also the header's accent */
  park: number;
  /** the project's accent. The case parts are written against accent-gold, so other projects remap that one variable here. */
  accent?: "gold" | "blue" | "teal";
  /** the viewer's parts, for the reading path; none on the picker, whose sky stays at one dim */
  sections?: Section[];
  children: React.ReactNode;
}) {
  // rest the site's sky on this project's stop while the page is open
  const { sky } = useSky();
  useEffect(() => {
    sky.current?.setPark(park);
    return () => sky.current?.setPark(undefined);
  }, [sky, park]);

  const [read, setRead] = useState({ p: 0, i: 0 });
  const readRef = useRef(read);

  const onScroll = useCallback(
    (ev: UIEvent<HTMLElement>) => {
      if (!sections) return;
      const el = ev.currentTarget;
      const p = Math.min(1, el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight));
      let i = 0;
      sections.forEach((s, j) => {
        const sec = el.querySelector<HTMLElement>(`#${s.id}`);
        if (sec && sec.offsetTop - el.clientHeight * 0.45 <= el.scrollTop) i = j;
      });
      if (p > 0.985) i = sections.length - 1;
      const prev = readRef.current;
      if (Math.abs(p - prev.p) > 0.002 || i !== prev.i) {
        readRef.current = { p, i };
        setRead(readRef.current);
      }
    },
    [sections],
  );

  // the paper overlay
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [paper, setPaper] = useState<Paper | null>(null);
  const openPaper = useCallback((next: Paper) => {
    setPaper(next);
    dialogRef.current?.showModal();
  }, []);
  const closePaper = () => dialogRef.current?.close();

  const { p, i } = read;
  return (
    <PaperContext.Provider value={openPaper}>
      <div
        className="relative h-svh min-h-[640px] overflow-hidden font-body text-white compact:min-h-[760px]"
        style={accent === "gold" ? undefined : ({ "--color-accent-gold": `var(--color-accent-${accent})` } as React.CSSProperties)}
      >
        {/* desktop: a soft scrim behind the text column */}
        <div aria-hidden="true" className="fade-layer absolute inset-0 hidden bg-[radial-gradient(ellipse_60%_75%_at_18%_45%,rgba(4,6,14,0.62),rgba(4,6,14,0)_75%)] compact:block" />
        {/* darkens as you read: desktop 0.2 → 0.62 over the first sixth, phone 0.3 → 0.68 over the first eighth */}
        <div
          aria-hidden="true"
          className={`fade-layer absolute inset-0 bg-night-900 transition-opacity duration-300 ease-linear ${sections ? "opacity-(--dim-p) compact:opacity-(--dim-d)" : "opacity-50 compact:opacity-[0.42]"}`}
          style={sections ? ({ "--dim-d": 0.2 + Math.min(1, p * 6) * 0.42, "--dim-p": 0.3 + Math.min(1, p * 8) * 0.38 } as React.CSSProperties) : undefined}
        />
        <div aria-hidden="true" className="fade-layer pointer-events-none absolute inset-x-0 top-0 z-3 h-[120px] bg-[linear-gradient(rgba(4,6,14,0.78),rgba(4,6,14,0))]" />
        <Header current={park} links={LINKS} caseStudy />
        {sections ? (
          <>
            <SidePath
              current={i}
              nodes={sections.map((s) => ({ ...s, accent: "var(--color-accent-gold)" }))}
              label="Sections of this case study"
              litBehind
            />
            {/* phone: reading progress across the very top */}
            <div aria-hidden="true" data-page-fade className="absolute top-0 left-0 z-5 h-0.5 bg-accent-gold shadow-[0_0_8px_var(--color-accent-gold)] compact:hidden" style={{ width: `${(p * 100).toFixed(1)}%` }} />
          </>
        ) : null}
        <main
          onScroll={onScroll}
          className={`no-scrollbar absolute inset-0 z-2 overflow-x-hidden overflow-y-auto [&_:is(p,h1,h2,h3)]:[text-wrap:wrap] ${sections ? "compact:scroll-smooth motion-reduce:scroll-auto" : ""}`}
        >
          {children}
        </main>
        <dialog
          ref={dialogRef}
          aria-label="Original sketch page"
          onClose={() => {
            paper?.from?.focus();
            setPaper(null);
          }}
          onClick={(ev) => {
            if (!(ev.target as Element).closest("[data-paper]")) closePaper();
          }}
          className="m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center gap-5 border-0 bg-[rgba(4,6,14,0.55)] p-0 text-white backdrop-blur-[18px] backdrop:bg-transparent open:flex"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={closePaper}
            className="absolute top-5 right-5 size-11 cursor-pointer rounded-pill border-0 bg-[rgba(8,12,28,0.2)] font-display text-[26px] leading-none font-light text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)] backdrop-blur-[20px]"
          >
            ×
          </button>
          {paper ? (
            <>
              <div
                data-paper
                role="img"
                aria-label={`Original notebook page: ${paper.caption}`}
                className="aspect-[1823/2593] w-[min(calc(76vh*0.703),84vw)] -rotate-[1.2deg] rounded-[4px] bg-cover bg-center bg-no-repeat shadow-[0_30px_90px_rgba(0,0,0,0.65)]"
                style={{ backgroundImage: `url(/sketches/scan-${paper.name}.jpg)` }}
              />
              <p className="t-cue m-0 text-text-secondary">Original page · {paper.caption}</p>
            </>
          ) : null}
        </dialog>
      </div>
    </PaperContext.Provider>
  );
}

/** A process sketch in starlight. Selecting it shows the original notebook page. */
export function Sketch({
  name,
  caption,
  width,
  height,
  left = false,
}: {
  name: string;
  caption: string;
  width: number | string;
  height: number;
  /** notebook rows align their sketches left */
  left?: boolean;
}) {
  const open = useOpenPaper();
  return (
    <button
      type="button"
      aria-label={`Sketch: ${caption}. Show the original page`}
      onClick={(ev) => open({ name, caption, from: ev.currentTarget })}
      className="group m-0 block w-full cursor-zoom-in border-0 bg-transparent p-0 text-left text-inherit focus-visible:rounded-[8px] focus-visible:outline-offset-8 focus-visible:outline-white"
    >
      <div
        className="sketch group-hover:-translate-y-1 group-hover:opacity-100 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0"
        style={{ width, height, backgroundImage: `url(/sketches/sk-${name}.png)`, backgroundPosition: left ? "left center" : undefined }}
      />
    </button>
  );
}
