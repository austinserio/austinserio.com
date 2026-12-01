/*
 * Paints slices of the Milky Way's band off the main thread (see band.ts and world.ts).
 * Receives the noise table once, then row ranges; returns each slice's light, dust and
 * density, transferred rather than copied.
 */
import { bandGeometry, makeBand } from "./band";

type Init = { V: Float32Array; touch: boolean; bake: number };
let band: ReturnType<typeof makeBand> | null = null;
let FW = 0;

self.onmessage = (ev: MessageEvent<{ init?: Init; from?: number; to?: number }>) => {
  const { init, from, to } = ev.data;
  if (init) {
    band = makeBand(init.V, init.touch, init.bake);
    FW = bandGeometry(init.touch).FW;
    return;
  }
  if (!band || from === undefined || to === undefined) return;
  const n = (to - from) * FW;
  const ed = new Uint8ClampedArray(n * 4), adt = new Uint8ClampedArray(n * 4), dens = new Float32Array(n);
  for (let py = from; py < to; py++) band.row(py, ed, adt, dens, from);
  (self as unknown as Worker).postMessage({ from, to, ed, adt, dens }, [ed.buffer, adt.buffer, dens.buffer]);
};
