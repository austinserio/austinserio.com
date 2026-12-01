/*
 * The sky itself: the Milky Way traced from a reference photograph, built once.
 * Ported from build() in starter/sky/engine.reference.js. No React, no DOM
 * beyond offscreen canvases.
 *
 * Proportions are in reference fractions (X across, Y down, horizon at Y = 0.915)
 * mapped to world units.
 */
import { RW, TOP, bandGeometry, makeBand, prof, saturate, wx, wy, type RGB } from "./band";
import { rng } from "./rng";

export { cxAt, saturate, yAt } from "./band";
export type Star = { x: number; y: number; s: number; b: number; ph: number; sp: number; c: number; glow: boolean };
export type Bucket = { X: Float32Array; Y: Float32Array; Z: Float32Array; n: number };
export type CameraKey = { t: number; v: number; fx: number; fy: number };

const hex = ([r, g, b]: RGB) => `rgb(${r},${g},${b})`;

export function buildWorld({ touch, bake }: { touch: boolean; bake: number }) {
  const R = rng(1126);

  // value noise
  const V = new Float32Array(65536);
  for (let n = 0; n < 65536; n++) V[n] = R();
  // the band's painter: the same rows on the main thread or in workers
  const band = makeBand(V, touch, bake);
  const { fbm } = band;

  // the band is painted into two layers (light, and dust that darkens the sky)
  const { S, X0, Y0, Y1, FW, FH } = bandGeometry(touch);
  const em = document.createElement("canvas");
  em.width = FW; em.height = FH;
  const ab = document.createElement("canvas");
  ab.width = FW; ab.height = FH;
  const emCtx = em.getContext("2d")!;
  const abCtx = ab.getContext("2d")!;
  const eI = emCtx.createImageData(FW, FH);
  const aI = abCtx.createImageData(FW, FH);
  const ed = eI.data, adt = aI.data, dens = new Float32Array(FW * FH);
  const stars: Star[] = [];
  /** the stars sprinkled along the band, kept apart so they can rise in with it */
  const bandStars: Star[] = [];

  // stars are bucketed by colour and brightness, y-sorted so they can be culled by binary search
  let buckets: Bucket[] = [];
  let twinkling: Star[] = [];
  let bandBuckets: Bucket[] = [];
  let bandTwinkling: Star[] = [];
  /** which bucket a star draws from; twinkling stars are drawn one by one */
  const classify = (list: Star[]) => {
    const lists: Star[][] = Array.from({ length: 20 }, () => []);
    const tw: Star[] = [];
    for (const st of list) {
      if (st.glow || st.s > 1.25 || ((((st.x * 7.31 + st.y * 3.17) % 1) + 1) % 1) < 0.05) tw.push(st);
      else lists[st.c * 4 + Math.min(3, Math.floor(st.b * 4))].push(st);
    }
    return { lists, tw };
  };
  const pack = (list: Star[]): Bucket => {
    list.sort((a, b) => a.y - b.y);
    const n = list.length, X = new Float32Array(n), Y = new Float32Array(n), Z = new Float32Array(n);
    list.forEach((st, k) => { X[k] = st.x; Y[k] = st.y; Z[k] = st.s; });
    return { X, Y, Z, n };
  };
  const sortStars = () => {
    const { lists, tw } = classify(stars);
    buckets = lists.map(pack);
    tw.sort((a, b) => a.y - b.y);
    twinkling = tw;
  };

  /** add a slice of the stars sprinkled along the finished band; true once all are placed */
  let made = 0, tries = 0;
  const sprinkle = (t0: number, budget: number) => {
    while (made < 70000 && tries < 1500000) {
      tries++;
      const t = -0.02 + R() * 1.1, p = prof(t), y = -t * -TOP, x = wx(p[0]) + (R() * 2 - 1) * p[1] * RW * 2.2;
      const gx = Math.floor((x - X0) * S), gy = Math.floor((y - Y0) * S);
      if (gx < 0 || gy < 0 || gx >= FW || gy >= FH) continue;
      if (R() * 1.1 > dens[gy * FW + gx]) continue;
      made++;
      const r = R(), c = r < 0.62 ? 4 : r < 0.82 ? 0 : r < 0.93 ? 1 : 2;
      bandStars.push({ x, y, s: 0.45 + R() * 0.6, b: 0.14 + R() * 0.46, ph: R() * 6.28, sp: 0.6 + R() * 2.2, c, glow: false });
      if ((made & 1023) === 0 && performance.now() - t0 > budget) return false;
    }
    return true;
  };

  // The rows are painted by workers, in parallel and off the main thread, taking slices from a
  // shared queue; each result is copied straight into the band's images. Without workers, or
  // if one fails, the main thread paints whatever rows are left, a time slice per frame.
  // Slices are painted from the horizon up and uploaded as they land, so the band can start
  // rising out of the mound while its upper reaches are still being painted.
  let row = FH - 1;
  let rowsLeft = FH;
  const done = new Uint8Array(FH);
  /** rows already uploaded to the band's images, and the highest row of the run of them up from the horizon */
  const shown = new Uint8Array(FH);
  let shownTop = FH;
  const SLICE = 48;
  let queue: number[] = [];
  let workers: Worker[] = [];
  const stopWorkers = () => {
    workers.forEach((w) => w.terminate());
    workers = [];
    queue = [];
  };
  if (typeof Worker !== "undefined" && typeof window !== "undefined") {
    try {
      for (let f = 0; f < FH; f += SLICE) queue.unshift(f);
      const n = Math.max(1, Math.min(touch ? 2 : 4, (navigator.hardwareConcurrency || 2) - 1));
      for (let k = 0; k < n; k++) {
        const w = new Worker(new URL("./band.worker.ts", import.meta.url), { type: "module" });
        const next = () => {
          const from = queue.shift();
          if (from !== undefined) w.postMessage({ from, to: Math.min(FH, from + SLICE) });
        };
        w.onmessage = (ev: MessageEvent<{ from: number; to: number; ed: Uint8ClampedArray; adt: Uint8ClampedArray; dens: Float32Array }>) => {
          const { from, to } = ev.data;
          next();
          if (done[from]) return;
          ed.set(ev.data.ed, from * FW * 4);
          adt.set(ev.data.adt, from * FW * 4);
          dens.set(ev.data.dens, from * FW);
          done.fill(1, from, to);
          emCtx.putImageData(eI, 0, 0, 0, from, FW, to - from);
          abCtx.putImageData(aI, 0, 0, 0, from, FW, to - from);
          shown.fill(1, from, to);
          while (shownTop > 0 && shown[shownTop - 1]) shownTop--;
          rowsLeft -= to - from;
          if (rowsLeft <= 0) stopWorkers();
        };
        w.onerror = () => stopWorkers();
        w.postMessage({ init: { V, touch, bake } });
        workers.push(w);
        next();
      }
    } catch {
      stopWorkers();
    }
  }

  let ready = false;
  // finishing touches, each spread over frames so none of them stalls the walk:
  // upload the band, sprinkle its stars, then sort them one bucket at a time
  let phase = 0;
  let pending: { lists: Star[][]; tw: Star[]; out: Bucket[] } | null = null;
  /** Build the band within a time budget per call. Returns true once finished. */
  const step = (budget: number) => {
    if (ready) return true;
    const t0 = performance.now();
    if (rowsLeft > 0) {
      // the workers are on it
      if (workers.length) return false;
      while (row >= 0) {
        const py = row--;
        if (done[py]) continue;
        band.row(py, ed, adt, dens, 0);
        done[py] = 1;
        rowsLeft--;
        if (performance.now() - t0 > budget) return false;
      }
    }
    // rows the workers uploaded are already in place; upload the rest
    if (phase === 0) {
      if (shownTop > 0) emCtx.putImageData(eI, 0, 0);
      phase = 1;
      return false;
    }
    if (phase === 1) {
      if (shownTop > 0) abCtx.putImageData(aI, 0, 0);
      shownTop = 0;
      phase = 2;
      return false;
    }
    if (phase === 2) {
      if (!sprinkle(t0, budget)) return false;
      phase = 3;
      return false;
    }
    if (phase === 3) {
      const { lists, tw } = classify(bandStars);
      pending = { lists, tw, out: [] };
      phase = 4;
      return false;
    }
    const pd = pending!;
    while (pd.out.length < pd.lists.length) {
      pd.out.push(pack(pd.lists[pd.out.length]));
      if (performance.now() - t0 > budget) return false;
    }
    pd.tw.sort((a, b) => a.y - b.y);
    bandBuckets = pd.out;
    bandTwinkling = pd.tw;
    pending = null;
    ready = true;
    return true;
  };

  // crisp stars at screen resolution: a dense, colourful field
  const tint = () => { const r = R(); return r < 0.58 ? 0 : r < 0.8 ? 1 : r < 0.95 ? 2 : 3; };
  for (let n = 0; n < 42000; n++) {
    const y = TOP - 1400 + R() * (-TOP + 1400);
    const big = R() < 0.008;
    stars.push({ x: -5200 + R() * 10400, y, s: big ? 1.3 + R() * 0.9 : 0.45 + R() * 0.6, b: big ? 0.7 + R() * 0.3 : 0.12 + R() * 0.46, ph: R() * 6.28, sp: 0.6 + R() * 2.2, c: tint(), glow: big && R() < 0.3 });
  }
  // the orange star in the blue cloud, and a few bright planets/stars from the reference
  for (const [X, Y, c, s] of [[0.836, 0.327, 2, 2.4], [0.856, 0.335, 4, 1.8], [0.858, 0.672, 0, 3.0], [0.3, 0.448, 0, 2.2], [0.035, 0.465, 0, 1.8], [0.47, 0.585, 0, 1.8]]) {
    stars.push({ x: wx(X), y: wy(Y), s, b: 1, ph: R() * 6.28, sp: 0.8, c, glow: true });
  }
  sortStars();

  const starColors = ([[255, 255, 255], [201, 216, 255], [255, 200, 154], [231, 184, 255], [238, 211, 176]] as RGB[]).map((c) => hex(saturate(c, bake)));
  const sprites = ([[255, 255, 255], [201, 216, 255], [255, 190, 140], [231, 184, 255], [255, 241, 222]] as RGB[]).map((base) => {
    const rgb = saturate(base, bake).join(",");
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const x = c.getContext("2d")!;
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(${rgb},1)`);
    gr.addColorStop(0.1, `rgba(${rgb},0.85)`);
    gr.addColorStop(0.3, `rgba(${rgb},0.2)`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    return c;
  });

  // sky colour by altitude (reference Y), deepened for legibility
  const sky = ([[-0.3, [16, 13, 44]], [0.0, [26, 20, 62]], [0.2, [17, 18, 52]], [0.45, [10, 16, 44]], [0.62, [12, 26, 56]],
    [0.74, [20, 46, 76]], [0.82, [44, 68, 100]], [0.87, [98, 88, 124]], [0.905, [186, 120, 96]], [0.915, [220, 136, 86]]] as [number, RGB][])
    .map(([Y, c]) => [wy(Y), hex(saturate(c, bake))] as const);

  // horizon: a treeline, open prairie around Cahokia's mound where the path meets the sky,
  // and a worn footpath through the grass running to the foot of its stair
  const VX = wx(0.53);
  const CROWNS = [[wx(0.655), 40, 18], [wx(0.665), 48, 14], [wx(0.17), 36, 16]];
  // the mound: a broad grassed platform, flat-topped with softened shoulders
  const MB = 300, MT = 46, MH = 122;
  const moundH = (x: number) => {
    const a = Math.sqrt((x - VX) * (x - VX) + 40 * 40) - 40;
    const u = Math.max(0, Math.min(1, (a - MT) / (MB - MT)));
    // the slope eases out into the prairie at its foot
    return u >= 1 ? 0 : MH * (1 - u) * (1 - 0.2 * u * u) / (1 + 0.22 * u);
  };
  const treeline: number[] = [];
  const mound: number[] = [];
  for (let x = -6000; x <= 6000; x += 3) {
    let h = 30 + 10 * fbm(x / 140, 3.1, 3) + 7 * fbm(x / 9, 7.7, 2);
    // the trees thin to grass on the open ground around the mound
    const open = Math.max(0, Math.min(1, (Math.abs(x - VX) - MB * 1.05) / (MB * 0.9)));
    h = 5 + 3 * fbm(x / 7, 5.3, 2) + (h - 5) * open * open * (3 - 2 * open);
    CROWNS.forEach(([cx0, cy0, r0], n) => {
      const dx = x - cx0;
      if (Math.abs(dx) < r0) h = Math.max(h, cy0 + Math.sqrt(r0 * r0 - dx * dx) * (0.92 + 0.16 * fbm(x / 6, n, 2)));
    });
    treeline.push(x, -h);
    if (Math.abs(x - VX) <= MB) mound.push(x, -(moundH(x) + 1.2 * fbm(x / 5, 2.2, 2)));
  }

  // the footpath, in depth fractions d = 0 at the horizon to 1 at the bottom of the screen:
  // half-width as a fraction of depth, the edges wandering a little (the grass is in grass.ts)
  const pathEdge = Array.from({ length: 81 }, (_, k) => {
    const d = k / 80;
    return [d, 0.01 + 0.1 * d + d * (0.03 * (fbm(d * 7, 1.4, 2) - 0.5) + 0.012 * (fbm(d * 40, 3.3, 2) - 0.5)), 0.01 + 0.1 * d + d * (0.03 * (fbm(d * 7, 8.1, 2) - 0.5) + 0.012 * (fbm(d * 40, 6.6, 2) - 0.5))];
  });

  return {
    step,
    get ready() { return ready; },
    /** the band's images are painted and uploaded: it can start to rise */
    /** stop painting (the sky is gone) */
    destroy: stopWorkers,
    get bandPainted() { return phase >= 2; },
    /** the band is painted from here down to the horizon (world y): it may rise this far */
    get bandTop() { return phase >= 2 ? -Infinity : Y0 + shownTop / S; },
    get buckets() { return buckets; },
    get twinkling() { return twinkling; },
    get bandBuckets() { return bandBuckets; },
    get bandTwinkling() { return bandTwinkling; },
    band: { em, ab, X0, Y0, Y1, S, FW, FH, w: FW / S, h: FH / S },
    starColors,
    sprites,
    sky,
    treeline,
    mound,
    path: { x: VX, foot: 10, edge: pathEdge },
    warm: saturate([255, 146, 76], bake).join(","),
  };
}

export type World = ReturnType<typeof buildWorld>;

/** Camera stops: t along the band, log view height (world units), band position on screen. */
export const cameraKeys = (): CameraKey[] => [
  { t: 0.0, v: Math.log(2300), fx: 0.16, fy: 0.82 }, // landing: the footpath to the mound, and the path rising from it
  { t: 0.0, v: Math.log(5000), fx: 0.0, fy: 0.9 }, // the path: the whole road of stars at once
  { t: 0.22, v: Math.log(1500), fx: 0.22, fy: 0.5 }, // ShockTalk
  { t: 0.48, v: Math.log(1600), fx: -0.29, fy: 0.5 }, // WocconWaker (device on the left)
  { t: 0.73, v: Math.log(1800), fx: 0.14, fy: 0.5 }, // MMIP: the bright core
  { t: 0.5, v: Math.log(5400), fx: -0.22, fy: 0.52 }, // resting place: the whole walk in one view
];
