import { memo, useEffect, useRef } from "react";
import { getMarks, type MarkStar } from "@/lib/sky/marks";
import { vars } from "./section";

/** Lines only depend on the mark, so reveal changes never re-render them. */
const Lines = memo(function Lines({ index }: { index: 0 | 1 | 2 }) {
  const mark = getMarks()[index];
  return (
    <>
      {mark.lines.map((l, j) => (
        <span
          key={`l${j}`}
          className="absolute h-px origin-left bg-starlight"
          style={{
            left: l.x,
            top: l.y,
            width: l.w,
            transform: `rotate(${l.a}deg) scaleX(var(--a))`,
            opacity: "calc(0.5 * (1 - var(--k)))",
            transition: `transform var(--dur-medium) var(--ease-enter) ${(0.2 + j * 0.08).toFixed(2)}s, opacity 0.5s ease`,
          }}
        />
      ))}
    </>
  );
});

// --- stars ------------------------------------------------------------------------
// The stars are drawn on one canvas rather than as one element each: the MMIP hand alone has
// close to 900, and as elements every reveal made each its own GPU layer, stalling the scroll.
// The canvas keeps their look and timing exactly: a white disc with a glow that blurs the way
// CSS box-shadow does (canvas shadowBlur and box-shadow blur are defined alike), the same
// per-star delays, durations and easing curves, each change starting from where a star is.

/** cubic-bezier(x1, y1, x2, y2) as CSS evaluates it */
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const a = (p1: number, p2: number) => 1 - 3 * p2 + 3 * p1, b = (p1: number, p2: number) => 3 * p2 - 6 * p1, c = (p1: number) => 3 * p1;
  const at = (t: number, p1: number, p2: number) => ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
  const slope = (t: number, p1: number, p2: number) => 3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let n = 0; n < 8; n++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      t -= (at(t, x1, x2) - x) / s;
    }
    if (t < 0 || t > 1 || Math.abs(at(t, x1, x2) - x) > 1e-4) {
      let lo = 0, hi = 1;
      t = x;
      for (let n = 0; n < 30; n++) {
        if (at(t, x1, x2) < x) lo = t;
        else hi = t;
        t = (lo + hi) / 2;
      }
    }
    return at(t, y1, y2);
  };
};
// app/tokens.css: --ease-enter, --ease-travel, --dur-medium, --dur-long
const EASE_ENTER = bezier(0.2, 0.7, 0.2, 1);
const EASE_TRAVEL = bezier(0.6, 0, 0.25, 1);
const MEDIUM = 700;
const LONG = 1200;

/** one CSS-style transition: holds its start value through the delay, then eases to the end */
type Tween = { from: number; to: number; start: number; dur: number; ease: (x: number) => number };
const valueAt = (tw: Tween, now: number) =>
  now <= tw.start ? tw.from : tw.from + (tw.to - tw.from) * tw.ease(Math.min(1, (now - tw.start) / tw.dur));
const retarget = (tw: Tween, to: number, now: number, delay: number) => {
  if (to === tw.to) return;
  tw.from = valueAt(tw, now);
  tw.to = to;
  tw.start = now + delay;
};

type Live = { star: MarkStar; dx: number; dy: number; drawDelay: number; streamDelay: number; op: Tween; k: Tween };

const Stars = memo(function Stars({ index, drawn, streamed }: { index: 0 | 1 | 2; drawn: boolean; streamed: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef<Live[] | null>(null);
  const kick = useRef<() => void>(() => {});

  // build the stars once, at their resting values, and run the drawing loop
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const stars = getMarks()[index].stars;
    const n = stars.length;
    const a = drawn ? 1 : 0, k0 = streamed ? 1 : 0;
    live.current = stars.map((s, j) => ({
      star: s,
      // on wake, each star streams toward the middle of the device
      dx: Math.round(-(s.x - 150) * 0.86),
      dy: Math.round(-(s.y - 150) * 0.86),
      drawDelay: (((j * 7919) % n) / n) * 900,
      streamDelay: (((j * 104729) % n) / n) * 300,
      op: { from: 0, to: s.o * a * (1 - k0), start: 0, dur: MEDIUM, ease: EASE_ENTER },
      k: { from: 0, to: k0, start: 0, dur: LONG, ease: EASE_TRAVEL },
    }));
    for (const s of live.current) {
      s.op.from = s.op.to;
      s.k.from = s.k.to;
    }

    // device pixels per unit of the 300-unit box, through the stop's zoom and the mark's scale
    let ppu = 1;
    const sprites = new Map<string, { img: HTMLCanvasElement; half: number }>();
    const size = () => {
      const w = canvas.getBoundingClientRect().width;
      const next = Math.min(8, Math.max(0.5, ((w || 300) * (window.devicePixelRatio || 1)) / 300));
      if (Math.abs(next - ppu) < 0.01 && canvas.width) return;
      ppu = next;
      canvas.width = canvas.height = Math.round(300 * ppu);
      sprites.clear();
    };
    /** a star and its glow, drawn once per distinct size and colour */
    const sprite = (s: MarkStar) => {
      const key = `${s.s}|${s.g}|${s.c}`;
      let sp = sprites.get(key);
      if (!sp) {
        const half = Math.ceil((s.s / 2 + s.g * 1.6) * ppu) + 2;
        const img = document.createElement("canvas");
        img.width = img.height = half * 2;
        const x = img.getContext("2d")!;
        x.shadowColor = s.c;
        x.shadowBlur = s.g * ppu;
        x.fillStyle = "#FFFFFF";
        x.beginPath();
        x.arc(half, half, (s.s / 2) * ppu, 0, Math.PI * 2);
        x.fill();
        sp = { img, half };
        sprites.set(key, sp);
      }
      return sp;
    };

    let raf = 0;
    const draw = () => {
      raf = 0;
      const now = performance.now();
      let busy = false;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const s of live.current!) {
        const o = valueAt(s.op, now), k = valueAt(s.k, now);
        if (now < s.op.start + s.op.dur || now < s.k.start + s.k.dur) busy = true;
        if (o <= 0.002) continue;
        const sp = sprite(s.star);
        ctx.globalAlpha = Math.min(1, o);
        ctx.drawImage(sp.img, (s.star.x + s.dx * k) * ppu - sp.half, (s.star.y + s.dy * k) * ppu - sp.half);
      }
      ctx.globalAlpha = 1;
      if (busy) raf = requestAnimationFrame(draw);
    };
    kick.current = () => {
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const onResize = () => {
      size();
      kick.current();
    };
    size();
    draw();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      kick.current = () => {};
    };
    // built once per mark; later reveal changes animate from here
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  // a reveal change starts each star's transitions from wherever it is now
  useEffect(() => {
    if (!live.current) return;
    const now = performance.now(), a = drawn ? 1 : 0, k = streamed ? 1 : 0;
    for (const s of live.current) {
      retarget(s.op, s.star.o * a * (1 - k), now, s.drawDelay);
      retarget(s.k, k, now, s.streamDelay);
    }
    kick.current();
  }, [drawn, streamed]);

  return <canvas ref={ref} className="absolute inset-0 size-full" />;
});

export default function Constellation({ mark, scale, drawn, streamed }: { mark: 0 | 1 | 2; scale: number; drawn: boolean; streamed: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-1/2 z-3 -mt-[150px] -ml-[150px] size-[300px]"
      style={{ transform: `scale(${scale})`, ...vars({ "--a": drawn ? 1 : 0, "--k": streamed ? 1 : 0 }) }}
    >
      <Lines index={mark} />
      <Stars index={mark} drawn={drawn} streamed={streamed} />
    </div>
  );
}
