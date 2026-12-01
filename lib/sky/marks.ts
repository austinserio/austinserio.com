/*
 * Constellation mark generators (medicine wheel, waveform placeholder, MMIP hand),
 * ported from starter/sky/marks.reference.js. Output is in a 300x300 box.
 * Marks are white starlight, never accent-coloured.
 */
import { HAND_LINES, HAND_STARS } from "./marks.data";
import { rng } from "./rng";

export type MarkStar = {
  x: number;
  y: number;
  /** diameter */
  s: number;
  /** glow radius */
  g: number;
  /** glow colour */
  c: string;
  /** opacity */
  o: number;
  /** twinkle phase */
  d: number;
};
export type MarkLine = { x: number; y: number; w: number; a: number };
export type Mark = { stars: MarkStar[]; lines: MarkLine[] };

type StarOptions = { big?: boolean; mid?: boolean; dim?: boolean; c?: string };

const R2 = (n: number) => Math.round(n * 10) / 10;
const WHITE = "#FFFFFF";
const WARM = "#FFF3D6";

function kit(seed: number) {
  const rnd = rng(seed);
  const stars: MarkStar[] = [];
  const lines: MarkLine[] = [];
  const star = (x: number, y: number, o: StarOptions = {}) => {
    const s = o.big ? 3 + rnd() * 1.6 : o.mid ? 2 + rnd() * 0.8 : 0.7 + rnd() * 1.2;
    stars.push({
      x: R2(x),
      y: R2(y),
      s: R2(s),
      g: R2(s * (o.big ? 5 : 3.5)),
      c: o.c ?? WARM,
      o: R2(o.dim ? 0.2 + rnd() * 0.3 : 0.75 + rnd() * 0.25),
      d: R2(rnd() * 5),
    });
  };
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    lines.push({ x: R2(x1), y: R2(y1), w: R2(Math.hypot(x2 - x1, y2 - y1)), a: R2((Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI) });
  };
  const trail = (x1: number, y1: number, x2: number, y2: number, step: number, j: number, o: StarOptions) => {
    const n = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / step));
    for (let i = 1; i < n; i++) {
      const t = i / n;
      star(x1 + (x2 - x1) * t + (rnd() - 0.5) * j, y1 + (y2 - y1) * t + (rnd() - 0.5) * j, o);
    }
  };
  return { rnd, stars, lines, star, line, trail };
}

/** ShockTalk: four-colour wheel, diagonal cross. */
function wheel(): Mark {
  const k = kit(11);
  const cx = 150, cy = 150, R = 118, PI = Math.PI;
  for (let i = 0; i < 240; i++) {
    const t = (i / 240) * 2 * PI;
    const r = R + (k.rnd() - 0.5) * 4;
    k.star(cx + Math.cos(t) * r, cy + Math.sin(t) * r, { big: k.rnd() < 0.05, mid: k.rnd() < 0.6, c: k.rnd() < 0.5 ? WHITE : WARM });
  }
  const node = (t: number): [number, number] => [cx + Math.cos(t) * R, cy + Math.sin(t) * R];
  for (let i = 0; i < 8; i++) {
    const [x, y] = node((i * PI) / 4);
    k.star(x, y, { big: true, c: WARM });
  }
  for (let i = 0; i < 4; i++) {
    const [x, y] = node(PI / 4 + (i * PI) / 2);
    k.trail(cx, cy, x, y, 3.6, 2.5, { c: WHITE, mid: true });
    k.line(cx, cy, x, y);
  }
  k.star(cx, cy, { big: true, c: WHITE });
  for (let n = 0; n < 200; n++) {
    const r = Math.sqrt(k.rnd()) * (R - 12);
    const t = k.rnd() * 2 * PI;
    const dx = Math.cos(t) * r, dy = Math.sin(t) * r;
    if (Math.min(Math.abs(dx - dy), Math.abs(dx + dy)) / Math.SQRT2 < 10) continue;
    k.star(cx + dx, cy + dy, { c: WHITE, dim: true });
  }
  return { stars: k.stars, lines: k.lines };
}

/** WocconWaker: stand-in waveform until a mark is chosen with the Nation. */
function wave(): Mark {
  const k = kit(23);
  const x0 = 24, x1 = 276, cy = 150, cyc = 3.5;
  const yAt = (x: number) => {
    const A = 80 * Math.exp(-Math.pow((x - 150) / 72, 2));
    return cy + A * Math.sin(((x - x0) / (x1 - x0)) * cyc * 2 * Math.PI);
  };
  for (let x = x0; x <= x1; x += 2.2) {
    k.star(x + (k.rnd() - 0.5) * 2, yAt(x) + (k.rnd() - 0.5) * 5, { c: k.rnd() < 0.5 ? WHITE : WARM, mid: k.rnd() < 0.4 });
  }
  const nodes: [number, number][] = [[x0, cy]];
  for (let i = 0; i < cyc * 2; i++) {
    const x = x0 + ((0.5 + i) / (cyc * 2)) * (x1 - x0);
    nodes.push([x, yAt(x)]);
  }
  nodes.push([x1, cy]);
  nodes.forEach(([x, y], i) => {
    k.star(x, y, { big: Math.abs(y - cy) > 20, mid: true, c: WHITE });
    if (i) k.line(nodes[i - 1][0], nodes[i - 1][1], x, y);
  });
  for (let n = 0; n < 50; n++) {
    const x = x0 + k.rnd() * (x1 - x0);
    k.star(x, cy + (k.rnd() - 0.5) * 8, { dim: true });
  }
  return { stars: k.stars, lines: k.lines };
}

/** MMIP: the movement's handprint, traced from the official mark. */
function hand(): Mark {
  const k = kit(37);
  for (const segment of HAND_LINES.split(";")) {
    const [x1, y1, x2, y2] = segment.split(",").map(Number);
    k.line(x1, y1, x2, y2);
  }
  for (const point of HAND_STARS.split(";")) {
    const [x, y, t] = point.split(",").map(Number);
    if (t === 1) k.star(x, y, { c: k.rnd() < 0.6 ? WHITE : WARM, mid: k.rnd() < 0.7, big: k.rnd() < 0.07 });
    else k.star(x, y, { c: WHITE, dim: true });
  }
  return { stars: k.stars, lines: k.lines };
}

let cache: [Mark, Mark, Mark] | null = null;

/** Generated once, then cached. Never call the generators in render. */
export function getMarks(): [Mark, Mark, Mark] {
  cache ??= [wheel(), wave(), hand()];
  return cache;
}
