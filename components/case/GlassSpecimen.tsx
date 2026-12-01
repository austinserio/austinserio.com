/*
 * Public stand-in for the live Glass UI specimens.
 *
 * The real component draws ShockTalk's glass with the app's own recipes. The Glass UI design system is
 * proprietary, so this repo shows a screenshot and a pointer to the live case study instead.
 * See it live: https://austinserio.com/work/shocktalk/glass-ui
 */
import PhoneFrame from "../PhoneFrame";

const LIVE = "https://austinserio.com/work/shocktalk/glass-ui";

/** The hero phone: a static screenshot of the app's home screen. */
export function GlassPhone({ width = 264, alt }: { width?: number; alt: string }) {
  return <PhoneFrame width={width} src="/screens/shocktalk-home.jpg" alt={alt} glow="color-mix(in srgb, var(--color-accent-gold) 40%, transparent)" glare={false} />;
}

/** The interactive anatomy stage, replaced by a placeholder. */
export function GlassAnatomy({ alt, phone = false }: { alt: string; phone?: boolean }) {
  return (
    <div role="img" aria-label={alt} className={`slot w-full text-[12px] ${phone ? "h-[340px]" : "h-[420px]"}`}>
      {"[ Live Glass UI specimen ]\nThe Glass UI design system is proprietary and isn't in this repo.\n"}
      <a href={LIVE} className="underline">
        See it live on austinserio.com
      </a>
    </div>
  );
}
