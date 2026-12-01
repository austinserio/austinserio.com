import type { Visual } from "@/data/caseStudies";
import PhoneFrame from "../PhoneFrame";
import LaptopFrame from "./LaptopFrame";
import { GlassPhone } from "./GlassSpecimen";
import PageLink from "../PageLink";
export { GUTTER } from "../section";

/* Small pieces the case-study pages share. Values come from the case-study boards. */

export const GOLD = "#FFC83D";

/** the page accent at alpha a (the case shell maps "gold" to the project's accent) */
export const glow = (a: number) => `color-mix(in srgb, var(--color-accent-gold) ${a * 100}%, transparent)`;

/** "← Back to the walk": a mono label that steps left on hover. `gold` stays gold (the phone hero). */
export function BackLink({ href, children, gold = false, className = "", style }: { href: string; children: React.ReactNode; gold?: boolean; className?: string; style?: React.CSSProperties }) {
  return (
    <PageLink
      href={href}
      style={style}
      className={`group t-eyebrow inline-flex min-h-11 items-center gap-2 no-underline transition-colors duration-300 ease-enter ${gold ? "text-accent-gold" : "text-text-secondary hover:text-white"} ${className}`}
    >
      <span aria-hidden="true" className="[font-family:ui-monospace,monospace] transition-transform duration-300 ease-enter group-hover:-translate-x-1 motion-reduce:transition-none">
        ←
      </span>
      {children}
    </PageLink>
  );
}

/** A 1px rule between parts. */
export function Rule({ className = "" }: { className?: string }) {
  return <div className={`h-px bg-[rgba(255,255,255,0.14)] ${className}`} />;
}

/** A placeholder for a visual not made yet, or the image itself at the same radius. */
export function Slot({
  src,
  alt,
  label,
  width,
  height,
  radius,
  fontSize = 12,
  className = "",
}: {
  src?: string | null;
  alt?: string;
  label?: string;
  width?: number | string;
  height: number;
  radius: number;
  fontSize?: number;
  className?: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt ?? ""} className={`block object-cover ${className}`} style={{ width: width ?? "100%", height, borderRadius: radius }} />;
  }
  return (
    <div className={`slot ${className}`} style={{ width: width ?? "100%", height, borderRadius: radius, fontSize }}>
      {label}
    </div>
  );
}

/** A phone render that already includes its device: the image as is, sized by height, no frame. */
export function Render({ src, alt, height, className = "" }: { src: string; alt: string; height: number; className?: string }) {
  const width = Math.round((height * 1125) / 2277);
  // The shadow and glow sit on a rounded layer behind the device, not on the image as a CSS filter:
  // Safari clips large drop-shadow filters inside scrolling, animated containers, which cut the glow off at one edge.
  return (
    <div className={`relative flex-none ${className}`} style={{ height, width }}>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          borderRadius: Math.round(width * 0.16),
          boxShadow: `0 ${Math.round(height * 0.07)}px ${Math.round(height * 0.1)}px rgba(0,0,0,0.6), 0 0 ${Math.round(height * 0.12)}px ${glow(0.3)}`,
        }}
      />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} className="relative block max-w-none" style={{ height, width }} />
    </div>
  );
}

/** The walk's tilted pair (back phone −8°, dimmed; front +4°, 150px over). Below 1241px, the front phone alone, upright. */
export function PhonePair({ visual }: { visual: Visual }) {
  if (visual.kind === "laptop") {
    return (
      <div className="w-[440px] laptop:w-[520px]">
        <LaptopFrame src={visual.src} alt={visual.alt} label={visual.label} focus={visual.focus} ratio={visual.ratio} glow={glow(0.4)} />
      </div>
    );
  }
  if (visual.kind === "image") return <Slot src={visual.src} alt={visual.alt} label={visual.label} width={420} height={300} radius={20} />;
  if (visual.kind === "render") return <Render src={visual.src} alt={visual.alt} height={545} />;
  if (visual.kind === "glass") return <div className="flex h-[545px] items-center laptop:h-[585px]"><GlassPhone width={264} alt={visual.alt} /></div>;
  const front = frontScreen(visual);
  const back = visual.kind === "pair" ? visual.back : null;
  if (front === null) return null;
  return (
    <div className="relative h-[545px] w-[264px] laptop:h-[585px] laptop:w-[424px]">
      {back ? (
        <div aria-hidden="true" className="absolute top-[34px] left-0 hidden origin-[70%_90%] -rotate-8 brightness-50 saturate-70 laptop:block">
          <PhoneFrame src={back} alt="" glow={glow(0.25)} glare={false} />
        </div>
      ) : null}
      <div className="absolute top-0 left-0 origin-[30%_90%] laptop:left-[150px] laptop:rotate-4">
        <PhoneFrame src={front} alt={visual.alt} glow={glow(0.4)} glare={false} video={videoSrc(visual)} island={hasIsland(visual)} />
      </div>
    </div>
  );
}

/** The screen a visual leads with: a pair's front phone, a single phone's screen. */
export const frontScreen = (v: Visual): string | null => (v.kind === "pair" ? v.front : v.kind === "phone" ? v.screen : v.kind === "video" ? v.poster : null);

/** The clip a visual plays on its phone screen, if it is a video. */
export const videoSrc = (v: Visual): string | undefined => (v.kind === "video" ? v.src : v.kind === "pair" ? v.video : undefined);

/** Whether the frame draws its Dynamic Island: not over footage that carries its own iPhone X notch. */
export const hasIsland = (v: Visual): boolean => !(v.kind === "video" && v.notch);

/** A dotted line ending in a gold dot: sketch → shipped. */
export function Connector({ width }: { width: number }) {
  return (
    <div aria-hidden="true" className="relative h-2.5 flex-none" style={{ width }}>
      <span className="absolute top-1/2 right-2.5 left-0 h-px bg-[repeating-linear-gradient(to_right,rgba(255,255,255,0.38)_0_3px,rgba(255,255,255,0)_3px_9px)]" />
      <span className="absolute top-1/2 right-0 -mt-[4.5px] size-[9px] rounded-pill bg-accent-gold shadow-[0_0_10px_var(--color-accent-gold)]" />
    </div>
  );
}

/** A caption's own soft scrim, feathered where its ellipse would be cut. */
export function CaptionScrim({ inset = "-left-[60px] -right-[60px] -top-[50px] -bottom-[50px]" }: { inset?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -z-1 ${inset} bg-[radial-gradient(ellipse_50%_50%_at_45%_50%,rgba(4,6,14,0.55),rgba(4,6,14,0)_100%)] [mask-image:linear-gradient(to_right,transparent,#000_12%)]`}
    />
  );
}
