"use client";

import { memo, useEffect, useRef, useState } from "react";
import { SECTIONS } from "@/data/site";
import PageLink from "./PageLink";
import { GUTTER } from "./section";

const LINK =
  "pointer-events-auto inline-flex min-h-11 items-center text-shadow-[0_1px_14px_rgba(4,6,14,0.85)]";
const NAV_LINK = `${LINK} t-nav-link px-3.5 opacity-82 transition-opacity duration-300 hover:opacity-100`;
const MENU_LINK =
  "inline-flex min-h-14 items-center text-[34px] font-semibold tracking-[-0.02em] transition-[opacity,translate] duration-500 ease-enter";
/** how long the menu takes to fade out before the dialog closes */
const MENU_OUT_MS = 320;
const MENU_ITEMS = ["home", "work", "contact"] as const;
const MENU_LABEL = { home: "Home", work: "Work", contact: "Contact" };

/** where the wordmark and nav go: in-page on the walk, back to the walk from other pages */
export type HeaderLinks = { home: string; work: string; contact: string };
const IN_PAGE: HeaderLinks = { home: "#top", work: "#stop-1", contact: "#rest" };

/** `caseStudy`: the case-study boards pad the phone header 16px rather than 12, with the nav at full white */
function Header({ current, links = IN_PAGE, caseStudy = false }: { current: number; links?: HeaderLinks; caseStudy?: boolean }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  /** the menu's animated state: the sheet and its links fade in and the burger turns to an X */
  const [shown, setShown] = useState(false);
  const outTimer = useRef(0);
  useEffect(() => () => clearTimeout(outTimer.current), []);

  const openMenu = () => {
    clearTimeout(outTimer.current);
    dialogRef.current?.showModal();
    setOpen(true);
    // a frame in the closed state first, so the opening transitions run
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
  };
  const close = () => {
    setShown(false);
    clearTimeout(outTimer.current);
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    outTimer.current = window.setTimeout(() => dialogRef.current?.close(), instant ? 0 : MENU_OUT_MS);
  };
  const row = `mx-auto box-border flex max-w-[1280px] items-center justify-between compact:px-10 compact:py-5 ${caseStudy ? `py-4 px-(--gutter) compact:pl-16 laptop:pl-10 ${GUTTER}` : "px-6 py-3"}`;
  const wordmark = (onClick?: () => void) => (
    <NavLink href={links.home} onClick={onClick} aria-label="Austin Serio, home" className={`${LINK} t-wordmark`}>
      <span className="font-bold transition-colors duration-700 ease-enter" style={{ color: SECTIONS[current].accent }}>
        AUSTIN
      </span>
      <span className="font-light">SERIO</span>
    </NavLink>
  );

  // the sheet is phone-only: close it if the window grows past the breakpoint
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 900px)");
    const onChange = () => desktop.matches && dialogRef.current?.close();
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-3">
      <div className={row}>
        {wordmark()}
        <nav aria-label="Main" className="hidden gap-1 compact:flex">
          <NavLink href={links.work} className={`${NAV_LINK} ${caseStudy ? "opacity-100" : ""}`}>Work</NavLink>
          <NavLink href={links.contact} className={`${NAV_LINK} ${caseStudy ? "opacity-100" : ""}`}>Contact</NavLink>
        </nav>
        <button
          type="button"
          aria-label="Open menu"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={openMenu}
          className="pointer-events-auto -mr-2.5 size-11 compact:hidden"
        >
          <Burger x={false} />
        </button>
      </div>
      {/* The sheet is see-through, a light tint and blur over the sky. Its header row sits exactly
          over the page's, so the burger seems to turn into the close button in place. */}
      <dialog
        ref={dialogRef}
        aria-label="Menu"
        onCancel={(ev) => {
          ev.preventDefault();
          close();
        }}
        onClose={() => {
          clearTimeout(outTimer.current);
          setOpen(false);
          setShown(false);
        }}
        className={`pointer-events-auto m-0 h-dvh max-h-none w-screen max-w-none flex-col border-0 bg-[rgba(4,6,14,0.42)] p-0 font-display text-white backdrop-blur-[14px] transition-opacity duration-300 ease-enter backdrop:bg-transparent open:flex ${shown ? "opacity-100" : "opacity-0"}`}
      >
        <div className={`${row} w-full`}>
          {wordmark(close)}
          <button type="button" aria-label="Close menu" onClick={close} className="pointer-events-auto -mr-2.5 size-11">
            <Burger x={shown} />
          </button>
        </div>
        <nav aria-label="Menu" className="flex flex-1 flex-col items-center justify-center gap-2 pb-16">
          {MENU_ITEMS.map((key, n) => (
            <NavLink
              key={key}
              href={links[key]}
              onClick={close}
              className={`${MENU_LINK} ${shown ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
              style={{ transitionDelay: shown ? `${120 + n * 70}ms` : "0ms" }}
            >
              {MENU_LABEL[key]}
            </NavLink>
          ))}
        </nav>
      </dialog>
    </header>
  );
}

/** two lines that cross into an X */
function Burger({ x }: { x: boolean }) {
  const line = "absolute top-1/2 left-1/2 -mt-px -ml-[11px] block h-0.5 w-[22px] rounded-pill bg-white shadow-[0_1px_8px_rgba(4,6,14,0.8)] transition-transform duration-300 ease-enter";
  return (
    <span aria-hidden="true" className="relative block size-full">
      <span className={line} style={{ transform: x ? "rotate(45deg)" : "translateY(-5px)" }} />
      <span className={line} style={{ transform: x ? "rotate(-45deg)" : "translateY(5px)" }} />
    </span>
  );
}

/** another page opens in place (PageLink); an anchor on this page stays an anchor */
function NavLink(props: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return props.href.startsWith("/") ? <PageLink {...props} /> : <a {...props} />;
}

/** re-renders only when its own props change, not on every step of the walk */
export default memo(Header);
