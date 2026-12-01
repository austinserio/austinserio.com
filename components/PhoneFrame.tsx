const SIZES = {
  sm: { width: 264, height: 545, radius: "var(--radius-phone)", screenW: 242, screenH: 523, screenRadius: "var(--radius-screen)", islandW: 70, islandH: 21 },
  lg: { width: 311, height: 647, radius: 55, screenW: 289, screenH: 625, screenRadius: 43, islandW: 84, islandH: 25 },
};

/** Python-style rounding (halves to even), which the case-study boards were generated with. */
const round = (x: number) => (Math.abs(x % 1) === 0.5 ? 2 * Math.round(x / 2) : Math.round(x));

/** The small frame scaled to any width, rounded exactly as the case-study boards are. */
function scaled(w: number, screenRatio?: number) {
  const k = (n: number) => round((n * w) / 264);
  const inset = k(11);
  // a screen ratio (an Android phone is 9:20) sets the height, so the screenshot is shown whole
  const height = screenRatio ? round((w - 2 * inset) / screenRatio) + 2 * inset : k(545);
  return {
    width: w, height, inset, radius: k(46), screenW: w - 2 * inset, screenH: height - 2 * inset, screenRadius: k(36),
    islandW: k(70), islandH: k(21), islandTop: k(8), islandRadius: k(12),
    shadow: `0 ${k(30)}px ${k(70)}px rgba(0,0,0,0.6)`,
    glowBlur: k(60), glowSpread: k(-10),
  };
}

type Props = {
  /** a screenshot, or null for a placeholder screen */
  src: string | null;
  alt: string;
  size?: keyof typeof SIZES;
  /** any width, scaled from the small frame (overrides size) */
  width?: number;
  /** rim glow in the stop's accent */
  glow: string;
  /** area of the screen to keep lit, in percentages */
  spotlight?: { left: string; top: string; width: string; height: string };
  /** colour boost for the screenshot only; 1 leaves it as shot */
  saturate?: number;
  /** the walk's moving glare; the case-study boards leave it out */
  glare?: boolean;
  /** label for a placeholder screen */
  placeholder?: string;
  /** a clip that plays muted and looping on the screen; src is its poster still */
  video?: string;
  /** the Dynamic Island; off for footage that carries its own notch (an iPhone X recording) */
  island?: boolean;
  /** the screen's width / height, for phones that aren't this frame's iPhone shape (Android: 9 / 20) */
  screenRatio?: number;
  /** an Android punch-hole camera instead of the Dynamic Island */
  punchHole?: boolean;
  /** live content drawn on the screen, over the screenshot (the glass specimens, the compare slider) */
  children?: React.ReactNode;
};

export default function PhoneFrame({ src, alt, size = "sm", width, glow, spotlight, saturate = 1, glare = true, placeholder, video, island = true, children, screenRatio, punchHole }: Props) {
  if ((width !== undefined && width !== 264) || screenRatio) {
    const s = scaled(width ?? 264, screenRatio);
    return (
      <div role={children ? "group" : "img"} aria-label={alt} className="relative flex-none" style={{ width: s.width, height: s.height }}>
        <div
          className="absolute inset-0 bg-[linear-gradient(145deg,#353a4c,#0b0d14_38%,#151925_70%,#2a2f40)]"
          style={{
            borderRadius: s.radius,
            boxShadow: `inset 1px 1px 0 rgba(255,255,255,0.28), inset -1px -1px 0 rgba(0,0,0,0.5), 0 0 0 1px rgba(0,0,0,0.6), ${s.shadow}, 0 0 ${s.glowBlur}px ${s.glowSpread}px ${glow}`,
          }}
        />
        <div className="absolute overflow-hidden bg-[#070a16]" style={{ left: s.inset, top: s.inset, width: s.screenW, height: s.screenH, borderRadius: s.screenRadius }}>
          {src || video || !children ? <Screen src={src} saturate={saturate} placeholder={placeholder} radius={s.screenRadius} video={video} /> : null}
          {children}
          {glare ? <div aria-hidden="true" className="glare absolute inset-0" /> : null}
          {punchHole ? <div aria-hidden="true" className="absolute left-1/2 rounded-pill bg-[#000]" style={{ top: s.islandTop + 2, width: s.islandH * 0.6, height: s.islandH * 0.6, marginLeft: -(s.islandH * 0.3) }} /> : null}
          {island && !punchHole ? (
            <div
              aria-hidden="true"
              className="absolute left-1/2 bg-[#000]"
              style={{ top: s.islandTop, width: s.islandW, height: s.islandH, marginLeft: -Math.floor(s.islandW / 2), borderRadius: s.islandRadius }}
            />
          ) : null}
        </div>
      </div>
    );
  }
  const s = SIZES[size];
  return (
    <div role={children ? "group" : "img"} aria-label={alt} className="relative" style={{ width: s.width, height: s.height }}>
      <div
        className="absolute inset-0 bg-[linear-gradient(145deg,#353a4c,#0b0d14_38%,#151925_70%,#2a2f40)]"
        style={{
          borderRadius: s.radius,
          boxShadow: `inset 1px 1px 0 rgba(255,255,255,0.28), inset -1px -1px 0 rgba(0,0,0,0.5), 0 0 0 1px rgba(0,0,0,0.6), var(--shadow-device), 0 0 60px -10px ${glow}`,
        }}
      />
      <div className="absolute top-[11px] left-[11px] overflow-hidden bg-[#070a16]" style={{ width: s.screenW, height: s.screenH, borderRadius: s.screenRadius }}>
        {src || video || !children ? <Screen src={src} saturate={saturate} placeholder={placeholder} radius={s.screenRadius} video={video} /> : null}
        {children}
        {spotlight ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute rounded-[14px] shadow-[0_0_0_999px_rgba(4,6,14,0.58),0_0_24px_2px_rgba(107,140,255,0.35)]"
            style={spotlight}
          />
        ) : null}
        {glare ? <div aria-hidden="true" className="glare absolute inset-0" /> : null}
        {island ? <div aria-hidden="true" className="absolute top-2 left-1/2 rounded-[12px] bg-[#000]" style={{ width: s.islandW, height: s.islandH, marginLeft: -s.islandW / 2 }} /> : null}
      </div>
    </div>
  );
}

function Screen({ src, saturate, placeholder, radius, video }: { src: string | null; saturate: number; placeholder?: string; radius: number | string; video?: string }) {
  if (video) {
    return (
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={video}
        poster={src ?? undefined}
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
        style={{ borderRadius: radius, filter: saturate === 1 ? undefined : `saturate(${saturate})` }}
      />
    );
  }
  if (!src) {
    return (
      <div className="slot absolute inset-0" style={{ borderRadius: radius, border: 0, fontSize: 10 }}>
        {placeholder}
      </div>
    );
  }
  // a background image, as in board T, so the screen resamples identically
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: `url(${src})`, filter: saturate === 1 ? undefined : `saturate(${saturate})` }}
    />
  );
}
