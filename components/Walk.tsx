"use client";

import { startTransition, useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { PROJECTS } from "@/data/projects";
import { SECTIONS } from "@/data/site";
import Header from "./Header";
import Hero from "./Hero";
import PathIntro from "./PathIntro";
import ProjectStop from "./ProjectStop";
import RestingPlace from "./RestingPlace";
import SidePath from "./SidePath";
import { useSky } from "./SkyStage";

/** Reveal phase: 0 on arrival, 1 constellation draws, 2 stars stream in and the device wakes. */
type Stop = { i: number; ph: 0 | 1 | 2 };

const SCROLL_KEYS = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "];

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Walk() {
  const [stop, setStop] = useState<Stop>({ i: 0, ph: 0 });
  const [intro, setIntro] = useState(false);
  const [moved, setMoved] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLElement>(null);
  // the site-wide sky (components/SkyStage), driven by this page's scroll
  const { sky: skyRef, setPick } = useSky();
  const indexRef = useRef(0);
  const offsets = useRef<{ height: number; tops: number[] } | null>(null);
  const timers = useRef<number[]>([]);
  const seen = useRef(new Set<number>());

  const enter = useCallback((i: number) => {
    // the next entry's reveal is a low-priority update: React may spread it over frames rather
    // than stall the scroll it starts in the middle of
    if (i > 0) startTransition(() => setMoved(true));
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (prefersReducedMotion()) {
      startTransition(() => setStop({ i, ph: 2 }));
      return;
    }
    startTransition(() => setStop({ i, ph: 0 }));
    if (i < 2 || i > 4) return;
    const again = seen.current.has(i);
    timers.current.push(
      window.setTimeout(() => startTransition(() => setStop({ i, ph: 1 })), again ? 20 : 300),
      window.setTimeout(() => {
        seen.current.add(i);
        startTransition(() => setStop({ i, ph: 2 }));
      }, again ? 500 : 1800),
    );
  }, []);

  // Progress = section index + fraction through it, from cached offsets: no layout reads on scroll.
  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    offsets.current ??= {
      height: el.clientHeight,
      tops: Array.from(el.children).filter((n): n is HTMLElement => n.tagName === "SECTION").map((n) => n.offsetTop),
    };
    const { tops, height } = offsets.current;
    const y = el.scrollTop + 1;
    const last = (limit: number) => tops.reduce((found, top, index) => (top <= limit ? index : found), 0);
    const si = last(y);
    const from = tops[si];
    const to = tops[si + 1] ?? from + height;
    skyRef.current?.setProgress(si + Math.max(0, Math.min(1, (y - from) / Math.max(1, to - from))));
    // the current stop is the one holding the middle of the screen
    const i = last(y + height / 2);
    if (i !== indexRef.current) {
      indexRef.current = i;
      skyRef.current?.setStop(i);
      enter(i);
    }
  }, [enter]);

  const goTo = useCallback((id: string, instant = false) => {
    const scroller = scrollRef.current;
    const section = scroller?.querySelector<HTMLElement>(`:scope > section[id="${CSS.escape(id)}"]`);
    if (!scroller || !section) return null;
    scroller.scrollTo({ top: section.offsetTop, behavior: instant || prefersReducedMotion() ? "instant" : "smooth" });
    return section;
  }, []);

  /** Every in-page link scrolls the walk container. */
  const onClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    const link = (event.target as Element).closest('a[href^="#"]');
    const id = link?.getAttribute("href")?.slice(1);
    if (id === undefined) return;
    event.preventDefault();
    if (!id) return; // placeholder link
    const section = goTo(id);
    // keyboard users continue from where they landed
    if (event.detail === 0) section?.focus({ preventScroll: true });
  };

  const onPickMark = useCallback((n: number) => void goTo(`stop-${n + 1}`), [goTo]);
  const onHoverMark = useCallback((n: number) => skyRef.current?.setHover(n), [skyRef]);
  useEffect(() => {
    setPick(onPickMark);
    return () => setPick(null);
  }, [onPickMark, setPick]);

  useEffect(() => {
    const scroller = scrollRef.current;
    if (!scroller) return;
    const resizer = new ResizeObserver(() => {
      offsets.current = null;
      onScroll();
    });
    resizer.observe(scroller);
    scroller.querySelectorAll(":scope > section").forEach((s) => resizer.observe(s));
    if (location.hash) goTo(location.hash.slice(1), true);
    // Arrow keys and space should walk without clicking first. Focus moves to the
    // scroller only on those keys, so Tab still starts at the header.
    const onKey = (ev: KeyboardEvent) => {
      if (ev.target === document.body && SCROLL_KEYS.includes(ev.key)) scroller.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    const introTimer = window.setTimeout(() => setIntro(true), prefersReducedMotion() ? 0 : 450);
    const pending = timers;
    return () => {
      resizer.disconnect();
      window.removeEventListener("keydown", onKey);
      clearTimeout(introTimer);
      pending.current.forEach(clearTimeout);
    };
  }, [goTo, onScroll]);

  // Device tilt and glare follow the pointer. Fine pointers only.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersReducedMotion() || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (ev: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const nx = ev.clientX / window.innerWidth - 0.5;
        const ny = ev.clientY / window.innerHeight - 0.5;
        stage.style.setProperty("--rx", `${(-ny * 7).toFixed(2)}deg`);
        stage.style.setProperty("--ry", `${(nx * 10).toFixed(2)}deg`);
        stage.style.setProperty("--gx", `${(50 - nx * 60).toFixed(1)}%`);
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  const { i, ph } = stop;

  return (
    <div ref={stageRef} onClick={onClick} className="relative h-svh overflow-hidden compact:min-h-[640px]">
      <noscript>
        <style>{`[data-reveal],[data-reveal] *{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <Header current={Math.min(i, SECTIONS.length - 1)} />
      <main
        ref={scrollRef}
        onScroll={onScroll}
        tabIndex={-1}
        className="no-scrollbar absolute inset-0 z-2 snap-y snap-mandatory overflow-x-hidden overflow-y-auto overscroll-y-contain focus-visible:outline-none"
      >
        <Hero active={i === 0 && intro} cue={i === 0 && intro && !moved} />
        <PathIntro active={i === 1} />
        {PROJECTS.map((project) => (
          <ProjectStop
            key={project.id}
            project={project}
            active={i === project.stop}
            near={Math.abs(i - project.stop) <= 1}
            drawn={i === project.stop && ph >= 1}
            awake={i === project.stop && ph >= 2}
          />
        ))}
        <RestingPlace active={i === 5} onHoverMark={onHoverMark} />
      </main>
      <SidePath current={Math.min(i, SECTIONS.length - 1)} />
    </div>
  );
}
