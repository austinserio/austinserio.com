"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/*
 * "Click through the prototype": a mono gold link that opens a clickable original in the glass overlay.
 * Each embed renders at its own natural size (the 2020 InVision export is 520 × 900 with its own phone skin;
 * the glass gallery is the app's own screen, exported for web at 390 × 844) and scales down to fit the window,
 * phones included. The iframe only loads when the overlay opens. `note` is the mono line under it.
 */
export type Prototype = {
  href: string;
  label: string;
  width?: number;
  height?: number;
  note?: string;
  rounded?: boolean;
  /** "link" (default): the mono gold link under a visual. "pill": a hollow gold pill under the moment's heading. */
  look?: "link" | "pill";
  /** "visual" (default): under the visual's caption. "heading": in the text column, under the heading. */
  placement?: "visual" | "heading";
};

export default function PrototypeButton({ href, label, width = 520, height = 900, note = "Original InVision prototype · 2020", rounded = false, look = "link" }: Prototype) {
  const W = width;
  const H = height;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [scale, setScale] = useState(1);

  const measure = useCallback(() => {
    setScale(Math.min(1, (window.innerWidth - 24) / W, (window.innerHeight - 110) / H));
  }, [W, H]);

  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [open, measure]);

  const show = () => {
    measure();
    setOpen(true);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={show}
        className={
          look === "pill"
            ? "group t-button relative inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-pill border-0 bg-transparent px-7 text-accent-gold shadow-[inset_0_0_0_1px_var(--color-accent-gold)] transition-colors duration-300 ease-enter hover:bg-[rgba(255,200,61,0.1)] motion-reduce:transition-none"
            : "group t-eyebrow relative mt-6 inline-flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 text-accent-gold"
        }
      >
        {label}
        <span aria-hidden="true" className="[font-family:ui-monospace,monospace] transition-transform duration-300 ease-enter group-hover:translate-x-1 motion-reduce:transition-none">
          →
        </span>
      </button>
      <dialog
        ref={dialogRef}
        aria-label={label}
        onClose={() => setOpen(false)}
        onClick={(ev) => {
          if (!(ev.target as Element).closest("[data-prototype]")) close();
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none flex-col items-center justify-center gap-3 border-0 bg-[rgba(4,6,14,0.55)] p-0 text-white backdrop-blur-[18px] backdrop:bg-transparent open:flex"
      >
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          className="absolute top-5 right-5 z-1 size-11 cursor-pointer rounded-pill border-0 bg-[rgba(8,12,28,0.2)] font-display text-[26px] leading-none font-light text-white shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28)] backdrop-blur-[20px]"
        >
          ×
        </button>
        {open ? (
          <>
            <div
              data-prototype
              className={`relative ${rounded ? "overflow-hidden rounded-[44px] shadow-[0_30px_90px_rgba(0,0,0,0.65),inset_0_0_0_1px_rgba(255,255,255,0.18)]" : ""}`}
              style={{ width: W * scale, height: H * scale }}
            >
              <iframe
                src={href}
                title={label}
                className="absolute top-0 left-0 origin-top-left border-0 bg-transparent"
                style={{ width: W, height: H, transform: `scale(${scale})` }}
              />
            </div>
            <p className="t-cue m-0 text-text-secondary">{note}</p>
          </>
        ) : null}
      </dialog>
    </>
  );
}
