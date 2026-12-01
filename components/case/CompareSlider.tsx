"use client";

import { useState } from "react";
import LaptopFrame from "./LaptopFrame";
import PhoneFrame from "../PhoneFrame";
import { glow } from "./parts";

export type ComparePair = { label: string; before: string; after: string | null; ratio: number; /** a muted looping clip for the before side; `before` is its poster */ beforeVideo?: string };

/**
 * Screenshots of the same screen, before and after, one over the other: drag (or arrow-key) the gold line to
 * wipe between them. Several pairs get a row of tabs above the frame. Each pair shares one aspect ratio.
 * A pair whose `after` is null shows the before screen alone, marked as waiting for its match.
 * The range input covers the whole frame, so pointer, touch and keyboard all work without custom handlers.
 */
export default function CompareSlider({
  pairs,
  beforeLabel,
  afterLabel,
  alt,
  device,
  pending = "[New-portal screen needed]",
  phoneWidth = 300,
}: {
  pairs: ComparePair[];
  beforeLabel: string;
  afterLabel: string;
  alt: string;
  /** "laptop": the slider sits inside a laptop's screen, for desktop screenshots shown in laptops elsewhere on the page;
   *  "phone": inside a phone frame, for phone screenshots (no Dynamic Island: one side may predate it) */
  device?: "laptop" | "phone";
  /** the label under a pair whose after screen isn't shot yet */
  pending?: string;
  /** the phone frame's width, for device "phone" */
  phoneWidth?: number;
}) {
  const [tab, setTab] = useState(0);
  const [pos, setPos] = useState(50);
  const p = pairs[tab];
  const name = pairs.length > 1 ? `${alt}, ${p.label}` : alt;

  // a plain function, not a component, so dragging never remounts the slider
  const wrap = (screen: React.ReactNode) =>
    device === "laptop" ? (
      <LaptopFrame src={null} alt="" ratio={p.ratio} glow={glow(0.4)}>
        {screen}
      </LaptopFrame>
    ) : device === "phone" ? (
      <PhoneFrame width={phoneWidth} src={null} alt={name} glow={glow(0.4)} glare={false} island={false} screenRatio={p.ratio}>
        {screen}
      </PhoneFrame>
    ) : (
      screen
    );

  return (
    <div className={device === "phone" ? "mx-auto" : "w-full"} style={device === "phone" ? { width: phoneWidth } : undefined}>
      {pairs.length > 1 ? (
        <div role="tablist" aria-label={alt} className="no-scrollbar -mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
          {pairs.map((q, j) => (
            <button
              key={q.label}
              type="button"
              role="tab"
              aria-selected={j === tab}
              onClick={() => {
                setTab(j);
                setPos(50);
              }}
              className={`t-cue min-h-9 flex-none cursor-pointer rounded-pill border px-3.5 transition-colors duration-300 ease-enter ${
                j === tab ? "border-accent-gold/70 bg-accent-gold/10 text-accent-gold" : "border-white/15 bg-transparent text-text-secondary hover:text-white"
              }`}
            >
              {q.label}
            </button>
          ))}
        </div>
      ) : null}

      {wrap(
      <div
        className={device ? "absolute inset-0 overflow-hidden select-none" : "relative w-full overflow-hidden rounded-[14px] border border-white/15 shadow-[0_20px_60px_rgba(0,0,0,0.5)] select-none"}
        style={device ? undefined : { aspectRatio: p.ratio }}
      >
        {p.after ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.after} alt={`${name}: ${afterLabel}`} className="absolute inset-0 block size-full object-cover object-top" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.beforeVideo ? (
              <video
                src={p.beforeVideo}
                poster={p.before}
                aria-label={`${name}: ${beforeLabel}`}
                className="absolute inset-0 block size-full object-cover object-top"
                style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
                autoPlay
                muted
                loop
                playsInline
                preload="metadata"
              />
            ) : (
              <img
                src={p.before}
                alt={`${name}: ${beforeLabel}`}
                className="absolute inset-0 block size-full object-cover object-top"
                style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
                draggable={false}
              />
            )}
            <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-accent-gold shadow-[0_0_12px_var(--color-accent-gold)]" style={{ left: `${pos}%` }}>
              <span className="absolute top-1/2 left-1/2 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-pill border border-white/30 bg-[rgba(10,12,20,0.55)] font-mono text-[12px] text-accent-gold backdrop-blur-md">
                ↔
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              aria-label={`${name}: drag to compare ${beforeLabel} with ${afterLabel}`}
              className="absolute inset-0 m-0 size-full cursor-ew-resize opacity-0"
            />
          </>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img src={p.before} alt={`${name}: ${beforeLabel}`} className="absolute inset-0 block size-full object-cover object-top" draggable={false} />
        )}
      </div>,
      )}

      {/* labels sit under the frame, so they never cover the screens */}
      <div aria-hidden="true" className={`t-cue flex justify-between gap-4 ${device === "laptop" ? "mt-5 px-[7%]" : device === "phone" ? "mt-5" : "mt-3"}`}>
        <span className="whitespace-nowrap text-text-tertiary">← {beforeLabel}</span>
        <span className="text-right whitespace-nowrap text-accent-gold">{p.after ? `${afterLabel} →` : pending}</span>
      </div>
    </div>
  );
}
