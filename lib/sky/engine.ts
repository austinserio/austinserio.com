/*
 * Path of Souls sky engine: framework-free canvas loop, ported from paint() and
 * the lifecycle wiring in starter/sky/engine.reference.js.
 * React talks to it only through the handle; React state never enters the loop.
 */
import type { Mark } from "./marks";
import { createGrass } from "./grass";
import { buildWorld, cameraKeys, cxAt, yAt, type CameraKey } from "./world";

export type SkyProps = { exposure: number; saturation: number };
export type SkyOptions = {
  /** element that holds the canvas and the devices; also receives the pointer cursor */
  stage: HTMLElement;
  touch: boolean;
  reducedMotion: boolean;
  marks: Mark[];
  /** resolved font-family string for canvas labels */
  monoFont: string;
  onPickMark: (index: number) => void;
  /**
   * Rest on this stop instead of walking (the case-study pages): its camera from the first
   * frame, the thread already walked to it. The band sits under the page's own [data-dev]
   * device area, or in the middle on phones, as on the walk.
   */
  park?: number;
};
export type SkyHandle = {
  /** section index + fraction through it, 0..5 */
  setProgress: (p: number) => void;
  setStop: (i: number) => void;
  setProps: (props: Partial<SkyProps>) => void;
  /** brighten a closing constellation (for keyboard focus) */
  setHover: (index: number) => void;
  /**
   * Rest on a stop (a case-study page), or walk again (undefined). The camera glides there on its
   * spring, so moving between pages keeps the sky continuous.
   */
  setPark: (stop: number | undefined) => void;
  destroy: () => void;
};

/** where each node sits along the band, and the walked height at each scene */
const NODE_T = [0.22, 0.48, 0.73, 0.95];
const HEAD_T = [0, 0, 0.22, 0.48, 0.73, 0.95];
const ACCENT = ["255,200,61", "107,140,255", "63,191,167", "255,200,61"];
const MARK_NAMES = ["SHOCKTALK", "WOCCONWAKER", "MMIP POLICY ANALYZER"];
const MARK_SIDE = [-1, 1, -1];
/** how far each closing mark's centre stands from the path, in world units, when there is room */
const MARK_AWAY = 950;

export function createSky(canvas: HTMLCanvasElement, opts: SkyOptions): SkyHandle {
  const { stage, touch, reducedMotion: reduce, marks } = opts;
  let park = opts.park;
  const props: SkyProps = { exposure: 1, saturation: 1.4 };
  const world = buildWorld({ touch, bake: touch ? props.saturation : 1 });
  const grass = createGrass({ touch });
  const K: CameraKey[] = cameraKeys();
  const ctx = canvas.getContext("2d")!;

  const applyFilter = () => {
    canvas.style.filter = touch ? "none" : `brightness(${props.exposure}) saturate(${props.saturation})`;
  };
  applyFilter();

  let prog = 0;
  let head = 0;
  let quiet = 0;
  let time = 0;
  let last = 0;
  /** how far the band has risen out of the horizon, 0 to 1, and how far its stars have faded in */
  let rise = 0;
  let bandStarsIn = 0;
  let shoot: { x: number; y: number; a: number; l: number } | null = null;
  let nextShoot = 5 + Math.random() * 5;
  let hover = -1;
  let closingAlpha = 0;
  const hoverMix = [0, 0, 0];
  const hits: { x: number; y: number; r: number }[] = [];
  const cam: CameraKey = { ...K[0] };
  /** the camera's velocity: it follows the scroll on a critically damped spring */
  const camVel: CameraKey = { t: 0, v: 0, fx: 0, fy: 0 };
  let narrow = false;
  let mid = false;
  let measuredAt = -1;
  let moving = true;
  /** the field is on screen, so the wind wants a steady 60fps rather than the twinkle's 30 */
  let windy = false;
  let raf = 0;
  let timer = 0;
  let destroyed = false;
  const size = { w: 0, h: 0, left: 0, top: 0 };

  const measureCanvas = () => {
    const r = canvas.getBoundingClientRect();
    size.w = canvas.clientWidth;
    size.h = canvas.clientHeight;
    size.left = r.left;
    size.top = r.top;
    narrow = size.w < 900;
    mid = !narrow && size.w < 1240;
    K[5] = narrow ? { t: 0.95, v: Math.log(2600), fx: 0, fy: 0.42 } : { t: 0.5, v: Math.log(5400), fx: mid ? -0.31 : -0.22, fy: 0.52 };
    K[0].fx = narrow ? 0.24 : 0.16;
    if (park !== undefined) K[park].fx = narrow ? 0 : cameraKeys()[park].fx;
    measuredAt = -1;
  };

  /** keep the band under each device: measure where the devices actually sit */
  const measureDevices = () => {
    if (!size.w) return;
    stage.querySelectorAll<HTMLElement>("[data-dev]").forEach((el) => {
      const r = el.getBoundingClientRect();
      const n = Number(el.dataset.dev);
      if (r.width && K[n]) K[n].fx = (r.left + r.width / 2 - size.left) / size.w - 0.5;
    });
  };

  const camAt = (p: number): CameraKey => {
    const i = Math.min(K.length - 2, Math.max(0, Math.floor(p)));
    let f = Math.max(0, Math.min(1, p - i));
    f = f * f * (3 - 2 * f);
    const a = K[i], b = K[i + 1];
    const L = (u: number, v: number) => u + (v - u) * f;
    if (i === 1) {
      // leaving the path for the first stop, the horizon sinks steadily out of view as the
      // camera rises, rather than holding while it zooms and then dropping away at the end
      const hz = (k: CameraKey) => k.fy - yAt(k.t) / Math.exp(k.v);
      const t = L(a.t, b.t), v = L(a.v, b.v);
      return { t, v, fx: L(a.fx, b.fx), fy: L(hz(a), hz(b)) + yAt(t) / Math.exp(v) };
    }
    return { t: L(a.t, b.t), v: L(a.v, b.v), fx: L(a.fx, b.fx), fy: L(a.fy, b.fy) };
  };

  /** index of the first sorted y at or below v */
  const first = (get: (m: number) => number, n: number, v: number) => {
    let lo = 0, hi = n;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (get(m) < v) lo = m + 1;
      else hi = m;
    }
    return lo;
  };

  /**
   * Each mark's name, drawn once with a soft dark halo so it reads where it crosses bright stars
   * (a canvas shadow drawn every frame would cost far too much). Redrawn when the scale or the
   * web font changes.
   */
  const labels: { key: string; img: HTMLCanvasElement & { base: number } }[] = [];
  const label = (n: number, dpr: number) => {
    const key = `${dpr}|${document.fonts?.status ?? ""}`;
    const hit = labels[n];
    if (hit && hit.key === key) return hit.img;
    const size = 12 * dpr, pad = Math.ceil(12 * dpr);
    const img = Object.assign(document.createElement("canvas"), { base: 0 });
    const c = img.getContext("2d")!;
    const font = `400 ${size}px ${opts.monoFont}`;
    c.font = font;
    c.letterSpacing = `${(0.14 * size).toFixed(1)}px`;
    const w = Math.ceil(c.measureText(MARK_NAMES[n]).width);
    img.width = w + 2 * pad;
    img.height = Math.ceil(size * 1.4) + 2 * pad;
    img.base = pad + Math.ceil(size);
    // resizing the canvas reset its state
    c.font = font;
    c.letterSpacing = `${(0.14 * size).toFixed(1)}px`;
    c.textAlign = "center";
    c.fillStyle = `rgb(${ACCENT[n]})`;
    c.shadowColor = "rgba(4,6,14,0.95)";
    c.shadowBlur = 8 * dpr;
    c.fillText(MARK_NAMES[n], img.width / 2, img.base);
    c.fillText(MARK_NAMES[n], img.width / 2, img.base);
    c.shadowBlur = 0;
    c.fillText(MARK_NAMES[n], img.width / 2, img.base);
    labels[n] = { key, img };
    return img;
  };

  const paint = (ts: number) => {
    const dpr = Math.min(touch ? 1.25 : 2, window.devicePixelRatio || 1);
    const W = Math.round(size.w * dpr), H = Math.round(size.h * dpr);
    if (!W || !H) return;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    if (!reduce) time += dt;

    // device positions are measured on load and resize, then rechecked only while the camera is
    // at rest: measuring mid-move forces the page to recalculate its layout during the animation
    if (measuredAt < 0 || (time - measuredAt > 2 && !moving) || reduce) {
      measuredAt = time;
      measureDevices();
    }

    const tgt = camAt(prog);
    const k = reduce ? 1 : 1 - Math.pow(0.03, dt);
    // The camera rides a critically damped spring toward where the scroll says it should be:
    // it trails by the same ~0.29s as a simple lag, but its speed can only change smoothly, so
    // uneven scroll updates (the snap's settling nudge, irregular wheel events) don't judder it.
    // Solved exactly per frame, so a long frame can't make it overshoot.
    const w = 7, ew = Math.exp(-w * dt);
    let drift = 0;
    for (const key of ["t", "v", "fx", "fy"] as const) {
      if (reduce) {
        cam[key] = tgt[key];
        camVel[key] = 0;
        continue;
      }
      const e0 = cam[key] - tgt[key], v0 = camVel[key], c = v0 + w * e0;
      cam[key] = tgt[key] + (e0 + c * dt) * ew;
      camVel[key] = (v0 - w * dt * c) * ew;
      drift = Math.max(drift, Math.abs(cam[key] - tgt[key]), Math.abs(camVel[key]) * 0.05);
    }

    const unit = H / Math.exp(cam.v);
    const ox = W * (0.5 + cam.fx) - cxAt(cam.t) * unit;
    const oy = H * cam.fy - yAt(cam.t) * unit;
    const SX = (x: number) => ox + x * unit;
    const SY = (y: number) => oy + y * unit;

    // sky
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    const s0 = SY(world.sky[0][0]), s1 = SY(0);
    const sky = ctx.createLinearGradient(0, s0, 0, s1);
    for (const [y, c] of world.sky) sky.addColorStop(Math.max(0, Math.min(1, (SY(y) - s0) / (s1 - s0))), c);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    // warm glow along the horizon, strongest to the right as in the reference
    const hz = SY(0), hr = 2200 * unit;
    ctx.save();
    ctx.translate(SX(1200), hz);
    ctx.scale(1, 0.22);
    const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, hr);
    gl.addColorStop(0, `rgba(${world.warm},0.5)`);
    gl.addColorStop(1, `rgba(${world.warm},0)`);
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = gl;
    ctx.fillRect(-hr, -hr, 2 * hr, 2 * hr);
    ctx.restore();

    // the band: dust first, then its light. Once painted, it rises out of the mound: a soft
    // front climbs from the horizon to the top of the band, the glow and its stars with it.
    if (!world.ready && !reduce) world.step(touch ? 5 : 10);
    const bd = world.band;
    // the front's world y and the depth of its soft edge: it eases out of the mound gently,
    // then gathers speed up the sky. It starts as soon as the first rows above the horizon are
    // painted, and never climbs past the rows painted so far.
    const EDGE = 1100;
    const frontAt = (r: number) => bd.Y1 - r * r * (3 - 2 * r) * (bd.Y1 - bd.Y0 + EDGE);
    if (reduce) {
      if (world.bandPainted) rise = 1;
    } else if (rise < 1 && world.bandTop < bd.Y1) {
      const next = Math.min(1, rise + dt / 2.6);
      if (frontAt(next) >= world.bandTop) rise = next;
    }
    if (world.ready && bandStarsIn < 1) bandStarsIn = reduce ? 1 : Math.min(1, bandStarsIn + dt / 1.2);
    const front = frontAt(rise);
    /** how much of the band shows at world y */
    const shown = (y: number) => Math.max(0, Math.min(1, (y - front) / EDGE));
    if (rise > 0) {
      ctx.setTransform(unit, 0, 0, unit, ox, oy);
      // fully risen rows in one piece, then the soft edge in thin strips of rising strength
      const STRIPS = 18;
      const drawRows = (img: HTMLCanvasElement, y0: number, y1: number) => {
        // rows rounded the same way at both ends, so neighbouring strips tile without overlap
        const r0 = Math.max(0, Math.round((y0 - bd.Y0) * bd.S)), r1 = Math.min(bd.FH, Math.round((y1 - bd.Y0) * bd.S));
        if (r1 > r0) ctx.drawImage(img, 0, r0, bd.FW, r1 - r0, bd.X0, bd.Y0 + r0 / bd.S, bd.w, (r1 - r0) / bd.S);
      };
      for (const [img, op] of [[bd.ab, "source-over"], [bd.em, "lighter"]] as const) {
        ctx.globalCompositeOperation = op;
        ctx.globalAlpha = 1;
        drawRows(img, front + EDGE, bd.Y1);
        for (let k = 0; k < STRIPS; k++) {
          ctx.globalAlpha = (k + 0.5) / STRIPS;
          drawRows(img, front + (EDGE * k) / STRIPS, front + (EDGE * (k + 1)) / STRIPS);
        }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1;
    }

    // stars
    const T = time, sz = dpr * Math.max(0.85, Math.min(1.5, 0.7 + 1000 / Math.exp(cam.v)));
    const yTop = (-16 - oy) / unit, yBot = (Math.min(H, hz) + 16 - oy) / unit;
    const stride = Math.max(1, Math.round(Math.exp(cam.v) / 2800)) * (touch ? 2 : 1);
    /** a set of star buckets between world y0 and y1, at a share of their brightness */
    const drawBuckets = (buckets: typeof world.buckets, y0: number, y1: number, share: number) => {
      if (share <= 0.002) return;
      for (let q = 0; q < buckets.length; q++) {
        const B = buckets[q];
        if (!B.n) continue;
        ctx.fillStyle = world.starColors[Math.floor(q / 4)];
        ctx.globalAlpha = (0.12 + (q % 4) * 0.22) * share;
        ctx.beginPath();
        const { X: BX, Y: BY, Z: BZ } = B;
        for (let n = first((m) => BY[m], B.n, y0); n < B.n; n += stride) {
          const wyv = BY[n];
          if (wyv > y1) break;
          const X = ox + BX[n] * unit;
          if (X < -4 || X > W + 4) continue;
          const Y = oy + wyv * unit, r = BZ[n] * sz;
          ctx.rect(X - r / 2, Y - r / 2, r, r);
        }
        ctx.fill();
      }
    };
    const drawTwinkling = (tw: typeof world.twinkling, share: (y: number) => number) => {
      for (let n = first((m) => tw[m].y, tw.length, yTop); n < tw.length; n++) {
        const st = tw[n];
        if (st.y > yBot) break;
        const X = ox + st.x * unit, Y = oy + st.y * unit;
        if (X < -16 || X > W + 16 || Y > hz) continue;
        const a = share(st.y);
        if (a <= 0.002) continue;
        const r = st.s * sz;
        ctx.globalAlpha = a * st.b * (0.55 + 0.45 * Math.sin(T * st.sp + st.ph));
        if (st.glow) ctx.drawImage(world.sprites[st.c], X - r * 3.5, Y - r * 3.5, r * 7, r * 7);
        else {
          ctx.fillStyle = world.starColors[st.c];
          ctx.fillRect(X - r / 2, Y - r / 2, r, r);
        }
      }
    };
    drawBuckets(world.buckets, yTop, yBot, 1);
    drawTwinkling(world.twinkling, () => 1);
    // the band's own stars come up with it, fading in as they arrive
    if (bandStarsIn > 0) {
      const BANDS = 6;
      drawBuckets(world.bandBuckets, Math.max(yTop, front + EDGE), yBot, bandStarsIn);
      for (let k = 0; k < BANDS; k++) {
        const a = Math.max(yTop, front + (EDGE * k) / BANDS), b = Math.min(yBot, front + (EDGE * (k + 1)) / BANDS);
        if (b > a) drawBuckets(world.bandBuckets, a, b, bandStarsIn * ((k + 0.5) / BANDS));
      }
      drawTwinkling(world.bandTwinkling, (y) => bandStarsIn * shown(y));
    }
    ctx.globalAlpha = 1;

    // the walk: a thread of light up the band, drawn as far as you've come, with an ember at its head
    const pi = Math.min(4, Math.max(0, Math.floor(prog)));
    let pf = Math.max(0, Math.min(1, prog - pi));
    pf = pf * pf * (3 - 2 * pf);
    const hT = HEAD_T[pi] + (HEAD_T[pi + 1] - HEAD_T[pi]) * pf;
    const headDrift = Math.abs(hT - head);
    head += (hT - head) * k;
    const mx = (t: number) => cxAt(t) + Math.sin(t * 23) * 26 + Math.sin(t * 61 + 1.3) * 9;
    const pts: [number, number, number][] = [];
    for (let t = 0.006; t <= 1.0; t += 0.004) pts.push([SX(mx(t)), SY(yAt(t)), t]);
    const strokeTo = (tEnd: number, w: number, col: string) => {
      ctx.beginPath();
      let started = false;
      for (const p of pts) {
        if (p[2] > tEnd) break;
        if (!started) { ctx.moveTo(p[0], p[1]); started = true; }
        else ctx.lineTo(p[0], p[1]);
      }
      ctx.lineWidth = w;
      ctx.strokeStyle = col;
      ctx.stroke();
    };
    const rp = Math.round(prog);
    const atStop = rp >= 2 && rp <= 4 ? Math.max(0, 1 - Math.abs(prog - rp) * 4) : 0;
    quiet += (atStop - quiet) * k;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";
    ctx.globalAlpha = 1 - 0.7 * quiet;
    ctx.setLineDash([2 * dpr, 7 * dpr]);
    strokeTo(1, 1 * dpr, "rgba(255,240,215,0.16)");
    ctx.setLineDash([]);
    strokeTo(head, 8 * dpr, "rgba(255,214,150,0.07)");
    strokeTo(head, 3 * dpr, "rgba(255,226,176,0.16)");
    strokeTo(head, 1.3 * dpr, "rgba(255,244,222,0.75)");
    NODE_T.forEach((t, n) => {
      const x = SX(mx(t)), y = SY(yAt(t)), on = head >= t - 0.004;
      const r = (on ? 4 : 2.6) * dpr;
      if (on) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r * 6);
        g.addColorStop(0, `rgba(${ACCENT[n]},0.55)`);
        g.addColorStop(1, `rgba(${ACCENT[n]},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x - r * 6, y - r * 6, r * 12, r * 12);
      }
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 6.283);
      if (on) { ctx.fillStyle = `rgb(${ACCENT[n]})`; ctx.fill(); }
      else { ctx.lineWidth = 1 * dpr; ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.stroke(); }
    });
    ctx.globalAlpha = 1 - quiet;
    const hx = SX(mx(head)), hy = SY(yAt(head)), pr = (1 + 0.18 * Math.sin(T * 2.4)) * dpr;
    const eg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 26 * pr);
    eg.addColorStop(0, "rgba(255,250,235,0.95)");
    eg.addColorStop(0.12, "rgba(255,226,176,0.65)");
    eg.addColorStop(1, "rgba(255,190,120,0)");
    ctx.fillStyle = eg;
    ctx.fillRect(hx - 26 * pr, hy - 26 * pr, 52 * pr, 52 * pr);
    ctx.globalAlpha = 1;

    // the resting place: every mark you passed hangs in the sky together
    const cA = narrow ? 0 : Math.max(0, Math.min(1, (prog - 4.35) / 0.55));
    closingAlpha = cA;
    if (cA > 0) {
      marks.forEach((m, n) => {
        const t = NODE_T[n], sc = (900 / 300) * unit;
        // each mark stands clear of the band (it is 900 world units across), as far out as the
        // screen allows on its side
        const px = SX(mx(t)), room = (MARK_SIDE[n] < 0 ? px : W - px) - 24 * dpr;
        const away = Math.max(560, Math.min(MARK_AWAY, room / unit - 450));
        const cx0 = px + MARK_SIDE[n] * away * unit, cy0 = SY(yAt(t));
        hits[n] = { x: cx0 / dpr, y: cy0 / dpr, r: (160 * sc) / dpr };
        hoverMix[n] += ((hover === n ? 1 : 0) - hoverMix[n]) * (reduce ? 1 : Math.min(1, dt * 8));
        const hv = hoverMix[n];
        ctx.globalCompositeOperation = "lighter";
        if (hv > 0.01) {
          const hg = ctx.createRadialGradient(cx0, cy0, 0, cx0, cy0, 190 * sc);
          hg.addColorStop(0, `rgba(${ACCENT[n]},${0.22 * hv * cA})`);
          hg.addColorStop(1, `rgba(${ACCENT[n]},0)`);
          ctx.fillStyle = hg;
          ctx.fillRect(cx0 - 190 * sc, cy0 - 190 * sc, 380 * sc, 380 * sc);
        }
        ctx.strokeStyle = `rgba(255,244,225,${0.32 * cA})`;
        ctx.lineWidth = 0.8 * dpr;
        for (const l of m.lines) {
          const a = (l.a * Math.PI) / 180;
          const x1 = cx0 + (l.x - 150) * sc, y1 = cy0 + (l.y - 150) * sc;
          ctx.beginPath();
          ctx.moveTo(x1, y1);
          ctx.lineTo(x1 + Math.cos(a) * l.w * sc, y1 + Math.sin(a) * l.w * sc);
          ctx.stroke();
        }
        ctx.fillStyle = "#FFFFFF";
        for (const s of m.stars) {
          const x = cx0 + (s.x - 150) * sc, y = cy0 + (s.y - 150) * sc, r = Math.max(0.5, s.s * 0.42) * dpr;
          ctx.globalAlpha = Math.min(1, s.o * cA * (0.7 + 0.3 * Math.sin(T * 1.7 + s.d * 3)) * (1 + 0.6 * hv));
          ctx.beginPath();
          ctx.arc(x, y, r, 0, 6.283);
          ctx.fill();
          if (s.s > 2.8) {
            ctx.globalAlpha = 0.25 * cA;
            ctx.beginPath();
            ctx.arc(x, y, r * 3, 0, 6.283);
            ctx.fill();
          }
        }
        ctx.globalAlpha = cA * (0.85 + 0.15 * hv);
        ctx.globalCompositeOperation = "source-over";
        const tag = label(n, dpr);
        const half = tag.width / 2;
        const lx = Math.max(half, Math.min(W - half, cx0)), ly = cy0 + 150 * sc + 22 * dpr;
        ctx.drawImage(tag, Math.round(lx - half), Math.round(ly - tag.base));
        // a faint tether from the mark to its node on the path
        ctx.globalAlpha = cA * 0.35;
        ctx.strokeStyle = `rgb(${ACCENT[n]})`;
        ctx.setLineDash([2 * dpr, 5 * dpr]);
        ctx.lineWidth = 0.8 * dpr;
        ctx.beginPath();
        ctx.moveTo(px, cy0);
        ctx.lineTo(cx0 - MARK_SIDE[n] * 150 * sc, cy0);
        ctx.stroke();
        ctx.setLineDash([]);
      });
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = "source-over";

    // shooting star
    if (!reduce) {
      if (!shoot && T > nextShoot) {
        shoot = { x: W * (0.15 + Math.random() * 0.6), y: H * (0.05 + Math.random() * 0.3), a: 0.35 + Math.random() * 0.5, l: 0 };
        nextShoot = T + 8 + Math.random() * 10;
      }
      if (shoot) {
        shoot.l += dt * 1.5;
        const len = 170 * dpr, run = shoot.l * W * 0.45;
        const x1 = shoot.x + Math.cos(shoot.a) * run, y1 = shoot.y + Math.sin(shoot.a) * run;
        const fade = Math.max(0, 1 - shoot.l * 1.4);
        const x2 = x1 - Math.cos(shoot.a) * len, y2 = y1 - Math.sin(shoot.a) * len;
        const gr = ctx.createLinearGradient(x1, y1, x2, y2);
        gr.addColorStop(0, `rgba(255,255,255,${0.8 * fade})`);
        gr.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = gr;
        ctx.lineWidth = 1.3 * dpr;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        if (fade <= 0) shoot = null;
      }
    }

    // ground, footpath, treeline and the mound (only when the horizon is on screen)
    if (hz < H + 10) {
      const gy = Math.max(hz, -10);
      const gg = ctx.createLinearGradient(0, hz, 0, H);
      gg.addColorStop(0, "#2e271b");
      gg.addColorStop(0.2, "#1d1912");
      gg.addColorStop(1, "#0c0a08");
      ctx.fillStyle = gg;
      ctx.fillRect(0, gy, W, H - gy + 2);
      // a worn dirt footpath through prairie grass to the foot of the mound's stair
      const pa = world.path, vx = SX(pa.x), depth = H - hz, foot = pa.foot * unit;
      if (depth > 2) {
        const halfAt = (d: number) => {
          const e = pa.edge[Math.min(pa.edge.length - 1, Math.round(Math.min(1, d) * (pa.edge.length - 1)))];
          return foot * Math.max(0, 1 - d) + ((e[1] + e[2]) / 2) * depth * Math.max(1, d);
        };
        const view = { ctx, W, H, dpr, hz, depth, vx, time, halfAt };
        grass.drawMass(view);
        const edgeAt = (n: number, f: number, side: 1 | 2) => {
          const [d] = pa.edge[n];
          return foot * (1 - d) * f + pa.edge[n][side] * depth * f;
        };
        const trace = (f: number) => {
          ctx.beginPath();
          for (let n = 0; n < pa.edge.length; n++) ctx.lineTo(vx - edgeAt(n, f, 1), hz + pa.edge[n][0] * depth);
          for (let n = pa.edge.length - 1; n >= 0; n--) ctx.lineTo(vx + edgeAt(n, f, 2), hz + pa.edge[n][0] * depth);
          ctx.closePath();
        };
        const pg = ctx.createLinearGradient(0, hz, 0, H);
        pg.addColorStop(0, "rgba(92,74,54,0.86)");
        pg.addColorStop(0.3, "rgba(52,42,32,0.93)");
        pg.addColorStop(1, "rgba(28,23,18,0.96)");
        ctx.fillStyle = pg;
        trace(1);
        ctx.fill();
        // the trodden middle, a shade paler
        const wg = ctx.createLinearGradient(0, hz, 0, H);
        wg.addColorStop(0, "rgba(140,112,82,0.1)");
        wg.addColorStop(1, "rgba(84,70,54,0.06)");
        ctx.fillStyle = wg;
        trace(0.45);
        ctx.fill();
        grass.drawStems(view);
      }
      // treeline
      const tl = world.treeline;
      ctx.fillStyle = "#05060a";
      ctx.beginPath();
      ctx.moveTo(SX(tl[0]), hz + 2);
      for (let n = 0; n < tl.length; n += 2) {
        const X = SX(tl[n]);
        if (X < -20 || X > W + 20) continue;
        ctx.lineTo(X, SY(tl[n + 1]));
      }
      ctx.lineTo(W + 20, hz + 2);
      ctx.lineTo(-20, hz + 2);
      ctx.closePath();
      ctx.fill();
      // the mound: a dark grassed silhouette, its face faintly lit by the sky, the stair up its middle
      const md = world.mound;
      ctx.beginPath();
      ctx.moveTo(SX(md[0]), hz + 2);
      for (let n = 0; n < md.length; n += 2) ctx.lineTo(SX(md[n]), SY(md[n + 1]));
      ctx.lineTo(SX(md[md.length - 2]), hz + 2);
      ctx.closePath();
      const mg = ctx.createLinearGradient(0, SY(-122), 0, hz);
      mg.addColorStop(0, "#141810");
      mg.addColorStop(1, "#07080a");
      ctx.fillStyle = mg;
      ctx.fill();
      const sTop = SY(-119), sw0 = 6 * unit, sw1 = pa.foot * unit;
      const sg = ctx.createLinearGradient(0, sTop, 0, hz);
      sg.addColorStop(0, "rgba(120,100,78,0.2)");
      sg.addColorStop(1, "rgba(100,82,62,0.12)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(vx - sw0, sTop);
      ctx.lineTo(vx + sw0, sTop);
      ctx.lineTo(vx + sw1, hz);
      ctx.lineTo(vx - sw1, hz);
      ctx.closePath();
      ctx.fill();
    }

    // soft vignette
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.4, W / 2, H / 2, Math.max(W, H) * 0.78);
    vg.addColorStop(0, "rgba(4,3,20,0)");
    vg.addColorStop(1, "rgba(4,3,20,0.5)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // full rate until the camera has truly settled (well under a pixel), so the end of each
    // glide doesn't step down to 30fps while it is still visibly moving
    moving =
      drift > 0.0002 || headDrift > 0.0002 || Math.abs(atStop - quiet) > 0.002 || !world.ready || rise < 1 || bandStarsIn < 1 || shoot !== null ||
      hoverMix.some((v, n) => Math.abs(v - (hover === n ? 1 : 0)) > 0.02);
    windy = !reduce && hz < H;
  };

  // --- loop -----------------------------------------------------------------

  const loop = (ts: number) => {
    raf = requestAnimationFrame(loop);
    // every frame while the camera moves; about 60fps for the wind in the grass; about 30fps
    // when only the stars twinkle
    if (!moving && ts - last < (windy ? 14 : 30)) return;
    paint(ts);
  };
  const start = () => {
    if (reduce || destroyed || raf) return;
    last = 0;
    moving = true;
    raf = requestAnimationFrame(loop);
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  /** reduced motion: no loop, repaint only when something changes */
  let stillQueued = 0;
  const paintStill = () => {
    if (!reduce || stillQueued || destroyed) return;
    stillQueued = requestAnimationFrame(() => {
      stillQueued = 0;
      paint(performance.now());
    });
  };
  const buildStill = () => {
    if (destroyed) return;
    const t0 = performance.now();
    if (world.step(16)) paintStill();
    // straight on while there is work here; a short wait while the workers paint
    else timer = window.setTimeout(buildStill, performance.now() - t0 < 2 ? 30 : 0);
  };

  // --- wiring ---------------------------------------------------------------

  const hitAt = (ev: PointerEvent | MouseEvent) => {
    if (closingAlpha <= 0.5) return -1;
    const x = ev.clientX - size.left, y = ev.clientY - size.top;
    return hits.findIndex((h) => h && Math.hypot(x - h.x, y - h.y) < h.r);
  };
  let pointerHover = -1;
  const onMove = (ev: PointerEvent) => {
    const n = hitAt(ev);
    if (n === pointerHover) return;
    pointerHover = n;
    hover = n;
    stage.style.cursor = n >= 0 ? "pointer" : "";
    moving = true;
    paintStill();
  };
  const onClick = (ev: MouseEvent) => {
    if ((ev.target as Element | null)?.closest?.("a,button")) return;
    const n = hitAt(ev);
    if (n >= 0) opts.onPickMark(n);
  };
  const onVisibility = () => (document.hidden ? stop() : start());

  const resizer = new ResizeObserver(() => {
    measureCanvas();
    paintStill();
  });
  resizer.observe(canvas);
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("click", onClick);
  document.addEventListener("visibilitychange", onVisibility);

  measureCanvas();
  if (park !== undefined) {
    measureDevices();
    prog = park;
    Object.assign(cam, camAt(park));
    head = HEAD_T[park];
    quiet = park >= 2 && park <= 4 ? 1 : 0;
  }
  if (reduce) {
    paintStill();
    buildStill();
    // canvas labels need the web font before the single paint
    document.fonts?.ready.then(paintStill);
  } else if (!document.hidden) {
    start();
  }

  return {
    setProgress(p) {
      prog = Math.max(0, Math.min(5, p));
      moving = true;
      paintStill();
    },
    setStop() {
      moving = true;
      paintStill();
    },
    setProps(next) {
      Object.assign(props, next);
      applyFilter();
    },
    setHover(index) {
      hover = index;
      moving = true;
      paintStill();
    },
    setPark(stop) {
      if (stop === park) return;
      park = stop;
      measureCanvas();
      if (stop !== undefined) prog = stop;
      moving = true;
      paintStill();
    },
    destroy() {
      destroyed = true;
      stop();
      world.destroy();
      cancelAnimationFrame(stillQueued);
      clearTimeout(timer);
      resizer.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("click", onClick);
      document.removeEventListener("visibilitychange", onVisibility);
      stage.style.cursor = "";
    },
  };
}
