/*
 * Prairie grass below the horizon, modelled on a dusk photograph of the mound: a dense olive
 * mass, fine dry stems on top catching the last of the light, the footpath's edges overgrown,
 * the nearest stems a little out of focus.
 *
 * The field is a photograph (the painted mass stands in until it loads); the stems above it are
 * drawn live. Wind shows as bright patches rolling across the field where the grass tips over,
 * a light breeze always and a gust every 5 to 7 seconds, with the stems bending in step with
 * the patches. Under reduced motion time stays 0 and the grass holds still.
 *
 * Depth d runs from 0 at the horizon to 1 at the bottom of the screen, a little past so stems
 * rooted just below still reach into view. Across, x is in screen widths from the path, or for
 * the stems fringing the path, in path half-widths.
 */
import { rng } from "./rng";

type RGB = [number, number, number];
type Stem = {
  d: number; x: number; h: number; lean: number; arch: number;
  stiff: number; ph: number; c: number; seed: boolean; side: number;
};
export type GrassView = {
  ctx: CanvasRenderingContext2D;
  W: number;
  H: number;
  dpr: number;
  hz: number;
  depth: number;
  /** the path's centre on screen */
  vx: number;
  time: number;
  /** the path's half-width in device pixels at depth d */
  halfAt: (d: number) => number;
};

// stems at night, from shadowed bases up through olive to dry straw and the gold of lit tips
const PAL: RGB[] = [[20, 21, 13], [38, 40, 22], [60, 60, 33], [88, 80, 49], [122, 104, 66], [160, 132, 84]];
const SEED: RGB = [176, 146, 98];
// the colour the far field takes from the glow along the horizon
const GLOW: RGB = [142, 112, 76];
const BANDS = [0.05, 0.1, 0.18, 0.3, 0.48, 0.72, 1.0, 9];
const NB = BANDS.length;
const DMAX = 1.3;
const XR = 1.0;

const hash = (k: number) => {
  const v = Math.sin(k * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** a gust every 5 to 7 seconds or so: it builds, flutters and settles over three and a half seconds */
const gustAt = (t: number) => {
  const P = 6, D = 3.6, k0 = Math.floor(t / P);
  let g = 0;
  for (let k = k0 - 1; k <= k0; k++) {
    const local = t - (k * P + hash(k) * 1.6);
    if (local <= 0 || local >= D) continue;
    const env = Math.sin((Math.PI * local) / D);
    g += (0.16 + 0.17 * hash(k + 91)) * env * env * (1 + 0.25 * Math.sin(local * 7.3 + k));
  }
  return g;
};

function valueNoise(seed: number) {
  const R = rng(seed);
  const V = new Float32Array(4096);
  for (let n = 0; n < V.length; n++) V[n] = R();
  const vn = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x0 = xi & 63, x1 = (xi + 1) & 63, y0 = (yi & 63) << 6, y1 = ((yi + 1) & 63) << 6;
    const a = V[y0 | x0], b = V[y0 | x1], c = V[y1 | x0], d = V[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  return (x: number, y: number, oct: number) => {
    let s = 0, amp = 0.5, tot = 0, f = 1;
    for (let o = 0; o < oct; o++) {
      s += amp * vn(x * f + o * 17.3, y * f + o * 31.7);
      tot += amp;
      amp *= 0.5;
      f *= 2.03;
    }
    return s / tot;
  };
}

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgba = (c: RGB, a: number) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a.toFixed(3)})`;
const bandOf = (d: number) => {
  let b = 0;
  while (d > BANDS[b]) b++;
  return b;
};

export function createGrass({ touch }: { touch: boolean }) {
  const R = rng(0x9a55);
  const fbm = valueNoise(0x51ed);
  // ground-plane coordinates, so patches shrink and flatten toward the horizon
  const patchAt = (x: number, d: number, f: number, o: number) => fbm((x * 3 * f) / (d + 0.12) + o, (2.2 * f) / (d + 0.12), 3);

  const stem = (d: number, x: number, side: number, lean: number, scale: number, warm: number): Stem => {
    const patch = 0.3 + 1.4 * patchAt(side ? 0.3 * side : x, d, 0.6, 0);
    const r = R();
    // the colour wanders in patches too: greener hollows, drier rises
    const c = Math.max(0, Math.min(5, Math.floor((0.4 * patchAt(x, d, 2.5, 40) + 0.6 * R()) * 5.6 + warm - 0.2)));
    return {
      d, x, side, lean,
      // most stems make the canopy; a long tail of stalks rises above it
      h: (0.05 + 0.09 * r + 0.22 * Math.pow(R(), 6)) * patch * scale,
      arch: R() < 0.12 ? 0.1 + 0.3 * R() : 0.04 * R(),
      stiff: 0.6 + 0.8 * R(),
      ph: R() * Math.PI * 2,
      c,
      seed: false,
    };
  };
  const depthPick = (dmin: number, bias: number) => dmin * Math.pow(DMAX / dmin, Math.pow(R(), bias));
  const byDepth = (p: Stem, q: Stem) => p.d - q.d;

  // the mass: painted once into the texture
  const mass: Stem[] = [];
  for (let n = 0; n < (touch ? 16000 : 44000); n++) mass.push(stem(depthPick(0.012, 0.75), (R() * 2 - 1) * XR, 0, 0.06 + (R() - 0.5) * 0.45, 1, -0.6));
  mass.sort(byDepth);

  // the live stems over it, in clumps whose stems fan out and cross, more of them dry and lit,
  // a few carrying seed heads
  const live: Stem[] = [];
  for (let c = 0; c < (touch ? 2800 : 7000); c++) {
    const d = depthPick(0.06, 0.7), x = (R() * 2 - 1) * XR, tilt = 0.06 + (R() - 0.5) * 0.3;
    // denser in some stretches, thinner in others
    if (patchAt(x, d, 0.8, 77) < 0.3 + 0.35 * R()) continue;
    const n = 2 + Math.floor(R() * 5);
    for (let k = 0; k < n; k++) {
      const s = stem(d + (R() - 0.5) * 0.003, x + (R() - 0.5) * 0.004, 0, tilt + (R() + R() + R() - 1.5) * 0.22, 1.1 * (0.6 + 0.6 * R()), 0.3);
      s.seed = R() < 0.025;
      if (s.seed) s.h *= 1.3;
      live.push(s);
    }
  }
  // grass crowding the path's edges, much of it arching out over the dirt
  for (let n = 0; n < (touch ? 320 : 700); n++) {
    const side = R() < 0.5 ? -1 : 1;
    const s = stem(0.03 + 1.25 * Math.pow(R(), 0.8), 0.95 + 0.45 * R(), side, -side * (0.05 + 0.25 * R()), 1, 0.3);
    if (R() < 0.25) s.arch = 0.2 + 0.25 * R();
    live.push(s);
  }
  live.sort(byDepth);

  // the nearest stems, rooted below the screen, tall and out of focus
  const fore: Stem[] = [];
  for (let n = 0; n < (touch ? 40 : 90); n++) {
    const s = stem(1.02 + 0.4 * R(), (R() * 2 - 1) * 0.9, 0, (R() - 0.5) * 0.7, 2.4, -0.4);
    fore.push(s);
  }
  fore.sort(byDepth);

  /** stroke stems [from, to) batched by depth band and colour */
  const strokeStems = (
    ctx: CanvasRenderingContext2D,
    list: Stem[],
    from: number,
    to: number,
    lw: number,
    alpha: (f: number) => number,
    place: (s: Stem, o: number[]) => boolean,
  ) => {
    let band = -1;
    let paths: (Path2D | null)[] = [];
    let seeds: Path2D | null = null;
    const flush = () => {
      if (band < 0) return;
      const f = Math.min(1, band / (NB - 2)), far = 1 - f;
      const mid = Math.min(1.25, band === 0 ? BANDS[0] : (BANDS[band - 1] + Math.min(1.3, BANDS[band])) / 2);
      ctx.lineCap = "round";
      ctx.lineWidth = Math.max(0.45, (0.22 + 0.62 * mid) * lw);
      paths.forEach((p, c) => {
        if (!p) return;
        ctx.strokeStyle = rgba(mix(PAL[c], GLOW, far * far * 0.6), alpha(f));
        ctx.stroke(p);
      });
      if (seeds) {
        ctx.lineWidth = Math.max(0.8, (0.6 + 1.5 * mid) * lw);
        ctx.strokeStyle = rgba(mix(SEED, GLOW, far * 0.5), alpha(f) * 0.5);
        ctx.stroke(seeds);
      }
      paths = [];
      seeds = null;
    };
    const o = [0, 0, 0, 0];
    for (let i = from; i < to; i++) {
      const s = list[i];
      const b = bandOf(s.d);
      if (b !== band) {
        flush();
        band = b;
      }
      if (!place(s, o)) continue;
      const [x0, y0, len, bend] = o;
      const sg = s.lean >= 0 ? 1 : -1;
      const tx = x0 + (bend + sg * s.arch * 0.5) * len, ty = y0 - len * (1 - 0.3 * bend * bend - 0.45 * s.arch);
      const cx = x0 + bend * len * 0.15, cy = y0 - len * (0.85 - 0.1 * s.arch);
      const P = (paths[s.c] ??= new Path2D());
      P.moveTo(x0, y0);
      P.quadraticCurveTo(cx, cy, tx, ty);
      if (s.seed) {
        // a seed head: the last stretch of the stalk, thicker and pale
        const S = (seeds ??= new Path2D());
        S.moveTo(x0 + (cx - x0) * 0.2 + (tx - x0) * 0.66, y0 + (cy - y0) * 0.2 + (ty - y0) * 0.66);
        S.lineTo(tx, ty);
      }
    }
    flush();
  };

  // --- the mass texture -------------------------------------------------------
  let tex: HTMLCanvasElement | null = null;
  let texKey = "";
  let texDone = 0;
  let TW = 0, TH = 0;

  const paintBase = (tctx: CanvasRenderingContext2D) => {
    // a low-resolution wash of the field's colour, mottled, smoothed up to full size
    const w = Math.ceil(TW / 4), h = Math.ceil(TH / 4);
    const small = document.createElement("canvas");
    small.width = w;
    small.height = h;
    const sctx = small.getContext("2d")!;
    const img = sctx.createImageData(w, h);
    const far: RGB = [78, 68, 44], midC: RGB = [38, 38, 23], near: RGB = [15, 16, 10];
    for (let v = 0; v < h; v++) {
      const d = ((v + 0.5) / h) * DMAX;
      const base = d < 0.3 ? mix(far, midC, Math.pow(d / 0.3, 0.7)) : mix(midC, near, Math.min(1, (d - 0.3) / 0.7));
      for (let u = 0; u < w; u++) {
        const x = ((u + 0.5) / w) * 2 * XR - XR;
        // long, low streaks in the distance, broad patches up close
        const n = 0.55 * patchAt(x * 0.35, d, 1.6, 7) + 0.45 * patchAt(x, d, 5, 19);
        const k = 0.62 + 0.8 * n, i = (v * w + u) * 4;
        img.data[i] = base[0] * k;
        img.data[i + 1] = base[1] * k;
        img.data[i + 2] = base[2] * k;
        img.data[i + 3] = 255;
      }
    }
    sctx.putImageData(img, 0, 0);
    tctx.imageSmoothingEnabled = true;
    tctx.drawImage(small, 0, 0, TW, TH);
  };

  /** build (or keep building) the mass for this canvas size; a few thousand stems a frame */
  const prepare = (W: number, H: number, dpr: number) => {
    const tw = Math.min(touch ? 2048 : 4096, Math.ceil((2 * XR * W) / 256) * 256);
    const th = Math.min(touch ? 384 : 768, Math.ceil((0.34 * H) / 64) * 64);
    const key = `${tw}x${th}x${dpr}`;
    if (key !== texKey) {
      TW = tw;
      TH = th;
      tex = document.createElement("canvas");
      tex.width = TW;
      tex.height = TH;
      paintBase(tex.getContext("2d")!);
      texKey = key;
      texDone = 0;
    }
    if (texDone < mass.length && tex) {
      const end = Math.min(mass.length, texDone + (touch ? 4000 : 9000));
      const ty = TH / DMAX;
      strokeStems(tex.getContext("2d")!, mass, texDone, end, dpr, (f) => 0.5 + 0.42 * f, (s, o) => {
        const len = s.h * s.d * ty;
        if (len < 0.8) return false;
        o[0] = ((s.x + XR) / (2 * XR)) * TW;
        o[1] = s.d * ty;
        o[2] = len;
        o[3] = s.lean;
        return true;
      });
      texDone = end;
    }
  };

  // --- the photographed field ---------------------------------------------------
  // "Grasslands at Dusk looking at the Horizon", George Meade Wildlife Refuge, Wisconsin,
  // from goodfreephotos.com (CC0 / public domain). Cropped to the field below the horizon and
  // graded ahead of time from a summer meadow's green toward night prairie, its lens vignette
  // evened out. Drawn straight from the decoded image, so the browser keeps it on the GPU.
  // Until it is ready, and if it never loads, the painted mass stands in.
  let photo: HTMLImageElement | null = null;
  let photoIn = 0;
  if (typeof window !== "undefined") {
    const img = new Image();
    img.decoding = "async";
    img.src = touch ? "/textures/prairie-field-sm.jpg" : "/textures/prairie-field.jpg";
    img
      .decode()
      .then(() => {
        photo = img;
      })
      .catch(() => {});
  }

  // --- per frame ----------------------------------------------------------------
  /** the field: the photograph (the painted mass until it has loaded), under the path */
  const drawMass = ({ ctx, W, H, dpr, hz, depth, vx }: GrassView) => {
    if (photoIn < 1) {
      prepare(W, H, dpr);
      if (tex) ctx.drawImage(tex, vx - XR * W, hz, 2 * XR * W, DMAX * depth);
    }
    if (!photo) return;
    photoIn = Math.min(1, photoIn + 1 / 24);
    // the photo lies in the same ground frame as the stems, so the two never slide apart as the
    // camera moves: anchored on the path, screen widths across, the ground's depth down. It
    // spans from well left of the path (where it sits on the landing) to past the right edge,
    // and keeps its own proportions when the ground is as deep as it is on the landing.
    const left = 0.8 * W, pw = 1.36 * W;
    const reach = Math.max(1.05, (pw * photo.naturalHeight) / photo.naturalWidth / (0.19 * H));
    ctx.globalAlpha = photoIn;
    const x0 = vx - left, ph = reach * depth;
    ctx.drawImage(photo, x0, hz, pw, ph);
    // where the path sits far to one side (the resting place), the field runs on past the
    // photo's edge in a mirrored copy, so the seam never shows
    const mirrored = (at: number) => {
      ctx.save();
      ctx.translate(at + pw, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(photo!, 0, hz, pw, ph);
      ctx.restore();
    };
    if (x0 + pw < W) mirrored(x0 + pw);
    if (x0 > 0) mirrored(x0 - pw);
    ctx.globalAlpha = 1;
    // the glow along the horizon lies across the far field
    const gl = ctx.createLinearGradient(0, hz, 0, hz + depth * 0.35);
    gl.addColorStop(0, `rgba(${GLOW[0]},${GLOW[1]},${GLOW[2]},0.42)`);
    gl.addColorStop(1, `rgba(${GLOW[0]},${GLOW[1]},${GLOW[2]},0)`);
    ctx.save();
    ctx.globalCompositeOperation = "soft-light";
    ctx.fillStyle = gl;
    ctx.fillRect(0, hz, W, depth * 0.35);
    ctx.restore();
  };

  // --- wind over the field ------------------------------------------------------------
  // Wind on a meadow shows mostly as bright patches rolling across it, where the grass tips
  // over and catches the light. A small field of those patches is worked out each frame in
  // the photo's ground frame: drifting noise in ground coordinates (so patches shrink toward
  // the horizon), carried left to right, a light breeze always, swelling as each gust passes.
  // It lights the field and bends the stems, so they lean exactly where a patch goes by.
  // across the whole screen wherever the path sits: a screen width either side of it
  const GW = touch ? 94 : 164, GH = touch ? 26 : 44;
  const LEFT = 1, SPAN = 2;
  const gust = new Float32Array(GW * GH);
  const sheen = typeof document !== "undefined" ? document.createElement("canvas") : null;
  const sheenCtx = sheen?.getContext("2d") ?? null;
  const sheenImg = sheenCtx ? sheenCtx.createImageData(GW, GH) : null;
  if (sheen) {
    sheen.width = GW;
    sheen.height = GH;
  }
  const windNoise = valueNoise(0x77d1);
  const smooth = (e0: number, e1: number, x: number) => {
    const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
    return t * t * (3 - 2 * t);
  };
  /** the wind field: how hard the grass is pressed over at each cell, about 0 to 1.3 */
  const blow = (time: number, W: number, depth: number, halfAt: (d: number) => number) => {
    for (let j = 0; j < GH; j++) {
      const d = ((j + 0.5) / GH) * DMAX, gd = d + 0.06;
      // patches thin out into the haze near the horizon
      const fade = smooth(0.02, 0.14, d);
      const hw = halfAt(d);
      for (let i = 0; i < GW; i++) {
        const xs = -LEFT + ((i + 0.5) / GW) * SPAN;
        const X = xs / gd, Z = 1 / gd;
        const g = gustAt(time - (xs + LEFT) * 1.1 - d * 0.4) / 0.33;
        const strength = 0.3 + 0.95 * g;
        const n = windNoise(X * 1.3 - time * 0.55, Z * 1.1 + time * 0.08, 2);
        let v = smooth(0.5, 0.82, n) * strength * fade;
        // the trodden path doesn't sway
        if (Math.abs(xs * W) < hw * 1.05) v = 0;
        gust[j * GW + i] = v;
      }
    }
  };
  const gustAtCell = (xs: number, d: number) => {
    const i = Math.max(0, Math.min(GW - 1, Math.floor(((xs + LEFT) / SPAN) * GW)));
    const j = Math.max(0, Math.min(GH - 1, Math.floor((d / DMAX) * GH)));
    return gust[j * GW + i];
  };

  /** the live stems, the path's fringe, the out-of-focus foreground and the wind on the field */
  const drawStems = ({ ctx, W, dpr, hz, depth, vx, time, halfAt }: GrassView) => {
    blow(time, W, depth, halfAt);
    const sway = 0.05 * Math.sin(time * 0.9) + 0.02 * Math.sin(time * 2.3 + 1.7);
    const bendAt = (s: Stem, x0: number) => {
      const g = gustAtCell((x0 - vx) / W, Math.min(DMAX, s.d));
      return s.lean + (sway + 0.42 * g) * s.stiff + (0.015 + 0.05 * g) * Math.sin(time * 3.1 + s.ph);
    };
    const place = (bare: number) => (s: Stem, o: number[]) => {
      const len = s.h * s.d * depth;
      if (len < 1.5 * dpr) return false;
      // over the photograph, the far field is the photo's own; stems join it nearer in
      if (photoIn > 0 && !s.side && s.d < 0.16 * photoIn) return false;
      const hw = halfAt(s.d);
      const x0 = s.side ? vx + s.side * s.x * hw : vx + s.x * W;
      // leave the trodden path bare; its edges have their own stems
      if (!s.side && Math.abs(x0 - vx) < hw * bare) return false;
      if (x0 < -len || x0 > W + len) return false;
      o[0] = x0;
      o[1] = hz + s.d * depth;
      o[2] = len;
      o[3] = bendAt(s, x0);
      return true;
    };
    strokeStems(ctx, live, 0, live.length, dpr, (f) => (0.6 + 0.35 * f) * (1 - 0.3 * photoIn), place(1.1));

    // the nearest stems, softened as if the lens were focused on the field beyond
    const prev = ctx.filter;
    ctx.filter = `blur(${(1.4 * dpr).toFixed(1)}px)`;
    strokeStems(ctx, fore, 0, fore.length, dpr * 1.5, () => 0.85, place(0.5));
    ctx.filter = prev;

    // the wind's patches of light, laid over the field in the photo's frame
    if (sheen && sheenCtx && sheenImg) {
      const px = sheenImg.data;
      for (let n = 0; n < GW * GH; n++) {
        const a = Math.min(1, gust[n]);
        px[n * 4] = 205;
        px[n * 4 + 1] = 170;
        px[n * 4 + 2] = 118;
        px[n * 4 + 3] = Math.round(a * 0.4 * 255);
      }
      sheenCtx.putImageData(sheenImg, 0, 0);
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(sheen, vx - LEFT * W, hz, SPAN * W, DMAX * depth);
      ctx.restore();
    }
  };

  return { drawMass, drawStems };
}
