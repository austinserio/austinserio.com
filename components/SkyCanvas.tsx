"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createSky, type SkyHandle } from "@/lib/sky/engine";
import { getMarks } from "@/lib/sky/marks";

/**
 * Mounts the engine once. Nothing here re-renders the canvas loop. `park` is the stop to start
 * resting on (a case-study page opened directly); later changes go through the handle.
 */
export default function SkyCanvas({ handleRef, onPickMark, park, className = "absolute inset-0" }: { handleRef?: RefObject<SkyHandle | null>; onPickMark?: (index: number) => void; park?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pickRef = useRef(onPickMark);
  const parkRef = useRef(park);

  useEffect(() => {
    pickRef.current = onPickMark;
  }, [onPickMark]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = canvas?.parentElement;
    if (!canvas || !stage) return;
    const sky = createSky(canvas, {
      stage,
      touch: window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 900,
      reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      marks: getMarks(),
      monoFont: getComputedStyle(canvas).fontFamily,
      onPickMark: (n) => pickRef.current?.(n),
      park: parkRef.current,
    });
    if (handleRef) handleRef.current = sky;
    return () => {
      sky.destroy();
      if (handleRef) handleRef.current = null;
    };
  }, [handleRef]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`${className} block size-full font-mono`} />;
}
