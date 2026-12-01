/**
 * A laptop for desktop screenshots, so they sit on the sky the way phone screens do.
 * Everything is sized in container units (cqw), so one frame works at any width: give it a wrapper with a width.
 * The lid matches PhoneFrame's dark metal and rim glow; the base is a slab with the opening notch.
 * The screen is a MacBook Pro 14" (1512 × 982); `focus` sets which part of a taller or wider screenshot shows.
 */
export default function LaptopFrame({
  src,
  alt,
  glow,
  focus = "top center",
  label,
  ratio = 1512 / 982,
  children,
}: {
  /** a screenshot, or null for a placeholder screen */
  src: string | null;
  alt: string;
  /** rim glow in the page's accent */
  glow: string;
  /** CSS object-position for the screenshot */
  focus?: string;
  /** placeholder label when there is no screenshot */
  label?: string;
  /** screen width ÷ height; pass the screenshot's own ratio to show all of it, uncropped */
  ratio?: number;
  /** live content for the screen (e.g. a comparison slider) instead of a screenshot */
  children?: React.ReactNode;
}) {
  return (
    <div role="img" aria-label={alt} className="relative w-full" style={{ containerType: "inline-size" }}>
      <div
        className="relative mx-[7cqw] bg-[linear-gradient(145deg,#353a4c,#0b0d14_38%,#151925_70%,#2a2f40)]"
        style={{
          padding: "2.1cqw 2.1cqw 2.6cqw",
          borderRadius: "3cqw 3cqw 1.2cqw 1.2cqw",
          boxShadow: `inset 1px 1px 0 rgba(255,255,255,0.28), inset -1px -1px 0 rgba(0,0,0,0.5), 0 0 0 1px rgba(0,0,0,0.6), 0 4cqw 9cqw rgba(0,0,0,0.6), 0 0 8cqw -1.5cqw ${glow}`,
        }}
      >
        <div className="relative overflow-hidden bg-[#070a16]" style={{ aspectRatio: String(ratio), borderRadius: "0.8cqw" }}>
          {children ? (
            children
          ) : src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt="" className="absolute inset-0 block size-full object-cover" style={{ objectPosition: focus }} />
          ) : (
            <div className="slot absolute inset-0" style={{ borderRadius: 0, fontSize: "max(10px, 1.6cqw)" }}>
              {label}
            </div>
          )}
        </div>
        {/* camera */}
        <div aria-hidden="true" className="absolute top-[0.75cqw] left-1/2 rounded-full bg-[#05070d] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]" style={{ width: "0.7cqw", height: "0.7cqw", marginLeft: "-0.35cqw" }} />
      </div>
      {/* base */}
      <div
        aria-hidden="true"
        className="relative bg-[linear-gradient(#3a4052,#151925_55%,#0b0d14)]"
        style={{ height: "2.2cqw", borderRadius: "0.4cqw 0.4cqw 3cqw 3cqw / 0.4cqw 0.4cqw 2.2cqw 2.2cqw", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.25), 0 2cqw 4cqw rgba(0,0,0,0.5)" }}
      >
        <div className="absolute top-0 left-1/2 bg-[#0b0d14]" style={{ width: "15cqw", height: "0.8cqw", marginLeft: "-7.5cqw", borderRadius: "0 0 1cqw 1cqw" }} />
      </div>
    </div>
  );
}
