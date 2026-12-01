/*
 * The Milky Way's band, pixel by pixel: everything needed to paint a row of its two layers
 * (light, and the dust that darkens the sky), with no DOM, so the same code runs on the main
 * thread or in a worker (band.worker.ts). Rows depend only on the noise table and fixed data,
 * so however they are split up, the band comes out the same.
 *
 * Proportions are in reference fractions (X across, Y down, horizon at Y = 0.915)
 * mapped to world units.
 */
export type RGB = [number, number, number];
type Glow = { x: number; y: number; rx: number; ry: number; c: RGB; s: number };

export const RW = 2000;
export const HZ = 0.915;
export const YS = 2.28 * RW;
export const wx = (X: number) => (X - 0.5) * RW;
export const wy = (Y: number) => (Y - HZ) * YS;
/** world y of the top of the reference */
export const TOP = -HZ * YS;

// band profile along its length, t = 0 at the horizon, 1 at the top of the reference
//   t      cx     hw     bright warm  dust  riftX  riftW
const PT = [
  [-0.06, 0.52, 0.06, 0.3, 0.45, 0.05, 0.56, 0.02],
  [0.0, 0.525, 0.065, 0.5, 0.62, 0.12, 0.56, 0.02],
  [0.06, 0.54, 0.075, 0.66, 0.66, 0.22, 0.57, 0.022],
  [0.11, 0.54, 0.08, 0.6, 0.62, 0.32, 0.57, 0.026],
  [0.18, 0.53, 0.085, 0.55, 0.62, 0.45, 0.56, 0.03],
  [0.25, 0.52, 0.09, 0.62, 0.66, 0.5, 0.552, 0.032],
  [0.33, 0.51, 0.095, 0.55, 0.62, 0.58, 0.548, 0.036],
  [0.41, 0.51, 0.105, 0.58, 0.66, 0.62, 0.542, 0.042],
  [0.47, 0.51, 0.12, 0.7, 0.7, 0.64, 0.54, 0.046],
  [0.53, 0.52, 0.15, 0.7, 0.55, 0.66, 0.535, 0.055],
  [0.6, 0.51, 0.185, 0.74, 0.55, 0.76, 0.515, 0.065],
  [0.67, 0.49, 0.205, 0.88, 0.62, 0.82, 0.49, 0.06],
  [0.73, 0.48, 0.2, 1.0, 0.75, 0.84, 0.47, 0.05],
  [0.8, 0.48, 0.185, 0.8, 0.62, 0.8, 0.46, 0.05],
  [0.88, 0.48, 0.18, 0.6, 0.7, 0.66, 0.5, 0.07],
  [0.95, 0.5, 0.195, 0.5, 0.72, 0.64, 0.56, 0.09],
  [1.1, 0.53, 0.23, 0.32, 0.72, 0.6, 0.6, 0.11],
];

export function prof(t: number): number[] {
  if (t <= PT[0][0]) return PT[0].slice(1);
  for (let k = 1; k < PT.length; k++) {
    if (t <= PT[k][0]) {
      const a = PT[k - 1], b = PT[k], f = (t - a[0]) / (b[0] - a[0]);
      return a.slice(1).map((v, j) => v + (b[j + 1] - v) * f);
    }
  }
  return PT[PT.length - 1].slice(1);
}

export const cxAt = (t: number) => wx(prof(t)[0]);
export const yAt = (t: number) => -t * -TOP;

/**
 * CSS saturate() applied to a single colour. Touch devices bake saturation into
 * colours because a full-screen CSS filter is too slow there.
 */
export function saturate([r, g, b]: RGB, s: number): RGB {
  if (s === 1) return [r, g, b];
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return [
    clamp((0.213 + 0.787 * s) * r + (0.715 - 0.715 * s) * g + (0.072 - 0.072 * s) * b),
    clamp((0.213 - 0.213 * s) * r + (0.715 + 0.285 * s) * g + (0.072 - 0.072 * s) * b),
    clamp((0.213 - 0.213 * s) * r + (0.715 - 0.715 * s) * g + (0.072 + 0.928 * s) * b),
  ];
}

/** the band's frame in world units, and its pixel size */
export function bandGeometry(touch: boolean) {
  const S = touch ? 0.45 : 0.62;
  const X0 = -1500, X1 = 1700, Y0 = Math.floor(TOP * 1.16), Y1 = 40;
  const FW = Math.round((X1 - X0) * S), FH = Math.round((Y1 - Y0) * S);
  return { S, X0, X1, Y0, Y1, FW, FH };
}

/**
 * The band's painter for a given noise table. `row` fills one row of the light (ed), dust
 * (adt) and density (dens) arrays, which hold rows from `base` on.
 */
export function makeBand(V: Float32Array, touch: boolean, bake: number) {
  const vn = (x: number, y: number) => {
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const x0 = xi & 255, x1 = (xi + 1) & 255, y0 = (yi & 255) << 8, y1 = ((yi + 1) & 255) << 8;
    const a = V[y0 | x0], b = V[y0 | x1], c = V[y1 | x0], d = V[y1 | x1];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const fbm = (x: number, y: number, oct: number) => {
    let s = 0, amp = 0.5, tot = 0, f = 1;
    for (let o = 0; o < oct; o++) {
      const c = 0.8, sn = 0.6, X = x * f, Y = y * f;
      s += amp * vn(X * c - Y * sn + o * 17.3, X * sn + Y * c + o * 31.7);
      tot += amp;
      amp *= 0.5;
      f *= 2.03;
    }
    return s / tot;
  };

  // hand-placed features, positions read off the reference
  const G = (X: number, Y: number, rx: number, ry: number, c: RGB, s: number): Glow => ({ x: wx(X), y: wy(Y), rx: rx * RW, ry: ry * YS, c, s });
  const GLOWS = [
    G(0.405, 0.255, 0.058, 0.034, [255, 182, 118], 1.6), // the bright core, left of the rift
    G(0.43, 0.29, 0.045, 0.035, [255, 180, 120], 0.6),
    G(0.36, 0.3, 0.09, 0.08, [190, 202, 240], 0.4), // blue-white haze beside the core
    G(0.575, 0.215, 0.042, 0.03, [235, 135, 80], 0.95),
    G(0.6, 0.265, 0.035, 0.025, [225, 130, 85], 0.6),
    G(0.52, 0.13, 0.04, 0.03, [220, 140, 95], 0.45), // orange dust glow right of the rift
    G(0.6, 0.3, 0.04, 0.03, [220, 150, 110], 0.35),
    G(0.505, 0.49, 0.03, 0.02, [255, 225, 190], 0.65), // knot mid-path
    G(0.52, 0.69, 0.028, 0.025, [255, 222, 190], 0.5),
    G(0.545, 0.84, 0.035, 0.025, [255, 226, 196], 0.55), // bright patch near the base
    G(0.84, 0.33, 0.03, 0.016, [110, 150, 235], 0.35), // blue cloud around the orange star
    G(0.81, 0.31, 0.03, 0.02, [150, 120, 200], 0.25),
  ];
  const PINK = [
    [0.475, 0.205, 0.008], [0.49, 0.235, 0.006], [0.455, 0.3, 0.005], [0.57, 0.4, 0.005], [0.53, 0.52, 0.004],
    [0.56, 0.62, 0.004], [0.55, 0.76, 0.005], [0.535, 0.845, 0.01], [0.555, 0.855, 0.006], [0.46, 0.13, 0.004],
  ].map(([X, Y, r]) => G(X, Y, r, r * 0.45, [235, 90, 185], 0.9));
  // dust lanes beyond the main rift: the tendril to the blue cloud, the brown upper right
  const LANES = [
    [0.6, 0.23, 0.68, 0.26, 0.01], [0.68, 0.26, 0.74, 0.295, 0.008], [0.74, 0.295, 0.8, 0.31, 0.007], [0.8, 0.31, 0.83, 0.325, 0.006],
    [0.7, 0.28, 0.76, 0.34, 0.005], [0.62, 0.36, 0.7, 0.4, 0.008], [0.4, 0.38, 0.45, 0.41, 0.01], [0.55, 0.12, 0.7, 0.05, 0.03],
  ].map(([a, b, c, d, w]) => ({ x1: wx(a), y1: wy(b), x2: wx(c), y2: wy(d), w: w * RW }));
  const DUSTPATCH = [G(0.66, 0.07, 0.16, 0.08, [0, 0, 0], 0.28), G(0.62, 0.17, 0.08, 0.05, [0, 0, 0], 0.22)];
  const segD = (x: number, y: number, L: (typeof LANES)[number]) => {
    const dx = L.x2 - L.x1, dy = L.y2 - L.y1;
    let f = ((x - L.x1) * dx + (y - L.y1) * dy) / (dx * dx + dy * dy);
    f = f < 0 ? 0 : f > 1 ? 1 : f;
    const ex = x - L.x1 - dx * f, ey = y - L.y1 - dy * f;
    return Math.sqrt(ex * ex + ey * ey);
  };

  // one function describes the band; the image and the star sprinkling both use it
  const field = (x: number, y: number, out: Float32Array) => {
    const t = -y / -TOP, p = prof(t), cx = wx(p[0]), hw = p[1] * RW;
    const u = (x - cx) / hw, u2 = u * u;
    const glow = Math.exp(-u2 * 1.4) + 0.24 * Math.exp(-u2 * 0.16);
    const m = fbm(x / 70, y / 70, 4), mottle = 0.22 + 1.6 * m * m;
    const big = fbm(x / 300 + 40, y / 300, 3);
    // dust: the main rift plus a web of filaments
    const wq = fbm(x / 160 + 9, y / 160, 3) * 2 - 1;
    const ridge = 1 - Math.abs(2 * fbm(x / 120 + wq * 0.45, y / 120 - wq * 0.45, 4) - 1);
    const fil = ridge < 0.58 ? 0 : Math.pow((ridge - 0.58) / 0.42, 1.3);
    const cl = fbm(x / 190 + 70, y / 190, 4), cloud = cl < 0.42 ? 0 : Math.min(1, (cl - 0.42) / 0.25);
    const rift = Math.exp(-Math.pow((x - wx(p[5])) / (p[6] * RW * 1.25), 2));
    let D = p[4] * (rift * (0.35 + 0.8 * big) + fil * 0.75 * Math.exp(-u2 * 0.5) * (0.35 + big) + cloud * 0.4 * Math.exp(-u2 * 0.45));
    for (const L of LANES) {
      const d = segD(x, y, L);
      if (d < L.w * 4) {
        const dd = d / (L.w * (0.7 + 0.8 * wq * wq));
        D += 0.6 * Math.exp(-dd * dd) * (0.35 + big);
      }
    }
    for (const q of DUSTPATCH) {
      const a = (x - q.x) / q.rx, b = (y - q.y) / q.ry;
      if (a * a + b * b < 9) D += q.s * Math.exp(-(a * a + b * b)) * (0.4 + big);
    }
    D = D > 1 ? 1 : D;
    // starlight: cool at the edges, warmer toward the core
    const w = p[3] * (1 - 0.55 * Math.min(1, Math.abs(u)));
    let r = 158 + 92 * w, g = 162 + 40 * w, b = 188 - 52 * w;
    const k = 0.62 * p[2] * glow * mottle * (1 - 0.88 * D);
    r *= k; g *= k; b *= k;
    // thin dust reddens the light behind it
    const red = 0.62 * p[2] * glow * mottle * D * (1 - D) * 1.6;
    r += 190 * red; g += 100 * red; b += 48 * red;
    for (const q of GLOWS) {
      const a = (x - q.x) / q.rx, bb = (y - q.y) / q.ry, e = a * a + bb * bb;
      if (e > 9) continue;
      const s = 0.75 * q.s * Math.exp(-e) * (0.55 + 0.9 * m) * (1 - 0.7 * D);
      r += q.c[0] * s; g += q.c[1] * s; b += q.c[2] * s;
    }
    for (const q of PINK) {
      const a = (x - q.x) / q.rx, bb = (y - q.y) / q.ry, e = a * a + bb * bb;
      if (e > 9) continue;
      const s = 0.55 * q.s * Math.exp(-e) * (0.6 + 0.8 * m);
      r += q.c[0] * s; g += q.c[1] * s; b += q.c[2] * s;
    }
    // the band settles into the horizon haze
    const hf = (t < 0.02 ? Math.max(0, (t + 0.03) / 0.05) : 1) * (t > 1.0 ? Math.max(0, 1 - (t - 1.0) / 0.14) : 1);
    out[0] = r * hf;
    out[1] = g * hf;
    out[2] = b * hf;
    out[3] = D * Math.exp(-u2 * 0.12) * hf;
    out[4] = glow * mottle * (1 - D) * p[2] * hf;
  };

  const geometry = bandGeometry(touch);
  const { S, X0, X1, Y0, FW } = geometry;
  const tone = (v: number) => 255 * (1 - Math.exp(-v / 190));
  const o = new Float32Array(5);
  const row = (py: number, ed: Uint8ClampedArray, adt: Uint8ClampedArray, dens: Float32Array, base: number) => {
    const y = Y0 + py / S, tr = -y / -TOP, pr = prof(tr), pc = wx(pr[0]), ph = pr[1] * RW;
    const xa = pc - ph * 4.2;
    let xb = pc + ph * 4.2;
    if (tr > 0.6 && tr < 0.85) xb = Math.max(xb, wx(0.9));
    const pa = Math.max(0, Math.floor((xa - X0) * S)), pb = Math.min(FW, Math.ceil((xb - X0) * S));
    for (let px = 0; px < FW; px++) ed[((py - base) * FW + px) * 4 + 3] = 255;
    for (let px = pa; px < pb; px++) {
      const x = X0 + px / S, i4 = ((py - base) * FW + px) * 4;
      field(x, y, o);
      const ef = Math.max(0, Math.min(1, (x - xa) / (ph * 1.4), (xb - x) / (ph * 1.4), (x - X0) / 320, (X1 - x) / 320));
      o[0] *= ef; o[1] *= ef; o[2] *= ef; o[3] *= ef;
      const gr = 0.8 + 0.4 * V[((py * 131 + px * 71) ^ (px * 13)) & 65535];
      let r = tone(o[0] * gr), g = tone(o[1] * gr), b = tone(o[2] * gr);
      if (bake !== 1) [r, g, b] = saturate([r, g, b], bake);
      ed[i4] = r; ed[i4 + 1] = g; ed[i4 + 2] = b; ed[i4 + 3] = 255;
      adt[i4] = 30; adt[i4 + 1] = 18; adt[i4 + 2] = 14; adt[i4 + 3] = Math.min(240, o[3] * 205);
      dens[(py - base) * FW + px] = o[4];
    }
  };
  return { fbm, row, geometry };
}
