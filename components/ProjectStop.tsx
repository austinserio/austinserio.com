import { memo, type MouseEvent } from "react";
import type { Project } from "@/data/projects";
import Constellation from "./Constellation";
import PhoneFrame from "./PhoneFrame";
import PolicyMap from "./PolicyMap";
import ProjectBlock from "./ProjectBlock";
import { REVEAL, SECTION, revealStyle, vars } from "./section";

const ROW =
  "mx-auto box-border flex w-full max-w-[1280px] flex-col-reverse items-stretch justify-center px-6 pt-[88px] pb-[28svh] compact:flex-nowrap compact:items-center compact:pt-[92px] compact:pr-10 compact:pb-10 compact:pl-8 wide:pt-24 wide:pr-12 wide:pb-12 wide:pl-10 laptop:pt-[104px] laptop:pr-[88px] laptop:pb-14";

/** Text and device are centred together as one pair; WocconWaker is mirrored. */
const LAYOUT: Record<Project["variant"], string> = {
  // board T: its 96px ShockTalk gap rule outranks the phone rule, so phones keep 96px here
  shocktalk: "gap-24 compact:flex-row compact:gap-12 wide:gap-24 laptop:gap-36",
  wocconwaker: "gap-8 compact:flex-row-reverse compact:gap-12 wide:gap-[88px] laptop:gap-pair-gap",
  mmip: "gap-8 compact:flex-row compact:gap-12 wide:gap-16 laptop:gap-24",
};

/** short laptop screens shrink the phones a step, so the phone and its caption fit under the header */
const PHONE_ZOOM =
  "[zoom:0.66] max-[381px]:[zoom:0.72] tablet:[zoom:0.95] compact:[zoom:0.66] wide:[zoom:0.82] laptop:[zoom:1] [@media(min-width:1241px)_and_(min-height:801px)_and_(max-height:900px)]:[zoom:0.9] [@media(min-width:1241px)_and_(min-height:681px)_and_(max-height:800px)]:[zoom:0.8] [@media(min-width:1241px)_and_(max-height:680px)]:[zoom:0.7] [@media(min-width:1101px)_and_(max-width:1240px)_and_(max-height:760px)]:[zoom:0.7] [@media(min-width:900px)_and_(max-width:1100px)_and_(max-height:700px)]:[zoom:0.58]";
/** the caption under the device is the link to the live product; it lights up in the stop's accent */
const CAPTION_HOVER: Record<Project["accent"], string> = {
  gold: "hover:text-accent-gold group-hover/dev:text-accent-gold",
  blue: "hover:text-accent-blue group-hover/dev:text-accent-blue",
  teal: "hover:text-accent-teal group-hover/dev:text-accent-teal",
};
/** with a mouse on a desktop layout, the phones open the same link; touch screens only follow the caption */
const POINTER = "(min-width: 900px) and (pointer: fine)";
const POINTER_CURSOR = "[@media(min-width:900px)_and_(pointer:fine)]:cursor-pointer";
/**
 * On desktop the caption hangs under the device without taking layout space, so the device sits
 * exactly where it did before; on phones it stays in the flow between device and text.
 * ShockTalk's sits under the front phone (150px into its 424px pair, scaled with the phones' zoom).
 */
const CAPTION_PLACE: Record<Project["variant"], string> = {
  shocktalk: "mt-5 compact:absolute compact:top-full compact:mt-5 compact:left-[calc(50%+50px)] compact:-translate-x-1/2 wide:left-[calc(50%+61px)] laptop:left-[calc(50%+75px)]",
  wocconwaker: "mt-5 compact:absolute compact:top-full compact:left-1/2 compact:-translate-x-1/2",
  // the map is wide and already carries its legend row, so its caption sits further off it
  mmip: "mt-8 compact:absolute compact:top-full compact:mt-8 compact:left-1/2 compact:-translate-x-1/2",
};

const MAP_ZOOM = "w-full compact:w-auto compact:[zoom:0.66] wide:[zoom:0.82] laptop:[zoom:1]";

function Device({ variant, active }: { variant: Project["variant"]; active: boolean }) {
  if (variant === "mmip") return <PolicyMap active={active} />;
  if (variant === "wocconwaker") {
    return (
      <PhoneFrame
        size="lg"
        src="/screens/wocconwaker-messenger.jpg"
        alt="WocconWaker chat in Messenger"
        glow="rgba(51,98,230,0.45)"
        spotlight={{ left: "2.5%", top: "53.2%", width: "96%", height: "27.8%" }}
      />
    );
  }
  return (
    <div className="relative h-[560px] w-[264px] compact:h-[585px] compact:w-[424px]">
      <div className="absolute top-[34px] left-0 hidden origin-[70%_90%] -rotate-8 brightness-50 saturate-70 compact:block">
        <PhoneFrame src="/screens/shocktalk-survivors-circle.jpg" alt="ShockTalk group page: the Indigenous Survivors Circle" glow="rgba(255,200,61,0.25)" saturate={1.4} />
      </div>
      <div className="absolute top-0 left-0 origin-[30%_90%] compact:left-[150px] compact:rotate-4">
        <PhoneFrame src="/screens/shocktalk-home.jpg" alt="ShockTalk home screen" glow="rgba(255,200,61,0.35)" saturate={1.4} />
      </div>
    </div>
  );
}

type Props = {
  project: Project;
  active: boolean;
  /** constellation stars are only mounted when this stop is current or adjacent */
  near: boolean;
  drawn: boolean;
  awake: boolean;
};

function ProjectStop({ project, active, near, drawn, awake }: Props) {
  const map = project.variant === "mmip";
  const live = project.live;
  // the map's states are their own targets, so only the phones open the link
  const openLive = live && !map ? (event: MouseEvent) => {
    if (event.defaultPrevented || !window.matchMedia(POINTER).matches) return;
    window.open(live.href, "_blank", "noopener,noreferrer");
  } : undefined;
  return (
    <section id={project.id} aria-labelledby={`${project.id}-title`} tabIndex={-1} className={`${SECTION} flex items-center`}>
      <div className={`${ROW} ${LAYOUT[project.variant]}`}>
        <ProjectBlock project={project} active={active} />
        <figure
          data-reveal
          className={`${REVEAL} group/dev relative m-0 flex flex-col items-center !delay-300 ${map ? "w-full self-stretch compact:w-auto compact:flex-[0_1_640px] compact:self-auto" : "flex-none self-center compact:self-auto"}`}
          style={revealStyle(active)}
        >
          <div data-dev={project.stop} className={`relative ${map ? MAP_ZOOM : PHONE_ZOOM}`}>
            {map ? (
              <div aria-hidden="true" className="pointer-events-none absolute -inset-x-[90px] -inset-y-20 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(4,6,14,0.7),rgba(4,6,14,0.4)_60%,rgba(4,6,14,0)_100%)]" />
            ) : null}
            <div data-reveal className="wake relative z-2" style={vars({ "--k": awake ? 1 : 0 })}>
              <div className={`tilt ${openLive ? POINTER_CURSOR : ""}`} onClick={openLive}>
                <Device variant={project.variant} active={active && awake} />
              </div>
            </div>
            {near ? <Constellation mark={project.mark} scale={project.markScale} drawn={drawn} streamed={awake} /> : null}
          </div>
          {live ? (
            <figcaption className={`relative z-2 whitespace-nowrap ${CAPTION_PLACE[project.variant]} before:pointer-events-none before:absolute before:-inset-x-20 before:-inset-y-10 before:-z-1 before:bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgba(4,6,14,0.5),rgba(4,6,14,0.22)_55%,rgba(4,6,14,0)_100%)] before:content-['']`}>
              <a
                href={live.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`group t-eyebrow inline-flex min-h-11 items-center text-text-secondary text-shadow-[0_0_16px_rgba(4,6,14,0.55)] transition-colors duration-300 ease-enter ${CAPTION_HOVER[project.accent]}`}
              >
                {live.label}
                <span className="sr-only"> for {project.name} (opens in a new tab)</span>
                <span aria-hidden="true" className="ml-1.5 inline-block [font-family:Outfit,sans-serif] text-[14px] tracking-normal transition-transform duration-300 ease-enter group-hover:translate-x-[5px]">→</span>
              </a>
            </figcaption>
          ) : null}
        </figure>
      </div>
    </section>
  );
}

/** re-renders only when its own props change, not on every step of the walk */
export default memo(ProjectStop);
