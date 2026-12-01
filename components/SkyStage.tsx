"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useLayoutEffect, useRef, type RefObject } from "react";
import type { SkyHandle } from "@/lib/sky/engine";
import { projectFor, type CaseStudy } from "@/data/caseStudies";
import SkyCanvas from "./SkyCanvas";

/*
 * One sky for the whole site. It lives in the root layout, so moving between the walk and the case
 * studies never rebuilds it: pages borrow its handle, and a case-study page parks it on its stop.
 * The stage also holds the pages, so the engine can find each page's device areas.
 */

type Sky = { sky: RefObject<SkyHandle | null>; setPick: (pick: ((index: number) => void) | null) => void };
const SkyContext = createContext<Sky | null>(null);

export function useSky() {
  const value = useContext(SkyContext);
  if (!value) throw new Error("useSky needs <SkyStage>");
  return value;
}

/** the stop a case-study URL rests on, for a page opened directly */
function parkFor(pathname: string) {
  const m = pathname.match(/^\/work\/([^/]+)/);
  if (!m) return undefined;
  try {
    return projectFor(m[1] as CaseStudy["project"]).stop;
  } catch {
    return undefined;
  }
}

export default function SkyStage({ children }: { children: React.ReactNode }) {
  const sky = useRef<SkyHandle | null>(null);
  const pick = useRef<((index: number) => void) | null>(null);
  const pathname = usePathname();
  const firstPark = useRef(parkFor(pathname));

  const setPick = useCallback((next: ((index: number) => void) | null) => {
    pick.current = next;
  }, []);
  const onPickMark = useCallback((n: number) => pick.current?.(n), []);

  // a new page has arrived: show it (the old one was faded out by PageLink)
  useLayoutEffect(() => {
    delete document.documentElement.dataset.leaving;
  }, [pathname]);

  return (
    <SkyContext.Provider value={{ sky, setPick }}>
      <div className="relative">
        <SkyCanvas handleRef={sky} onPickMark={onPickMark} park={firstPark.current} className="fixed inset-0" />
        {children}
      </div>
    </SkyContext.Provider>
  );
}
