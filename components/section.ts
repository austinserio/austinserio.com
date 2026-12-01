import type { CSSProperties } from "react";

/** One full-screen scene. Phones snap to each start and scroll freely inside. */
export const SECTION =
  "relative box-border min-h-svh snap-start overflow-x-clip focus-visible:outline-none compact:h-svh compact:min-h-[640px] compact:snap-always";

export const REVEAL = "transition-[opacity,transform] delay-[600ms] duration-700 ease-enter";

export const revealStyle = (shown: boolean, offset = 24): CSSProperties => ({
  opacity: shown ? 1 : 0,
  transform: `translateY(${shown ? 0 : offset}px)`,
});

/** Typed helper for CSS custom properties in a style prop. */
export const vars = (values: Record<`--${string}`, string | number>) => values as CSSProperties;

export const TITLE = "t-title text-[42px] max-[381px]:text-[36px] compact:text-[48px] wide:text-[60px]";

/**
 * A case-study page's side margin below the desktop layout, as --gutter: 24px on phones; on
 * tablets at least 56px, widening so the column never runs past 680px. Full-bleed strips use it
 * too, and so does the header on these pages, so everything lines up.
 */
export const GUTTER = "[--gutter:24px] tablet:[--gutter:max(56px,calc((100vw_-_680px)/2))]";
