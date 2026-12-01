import { memo } from "react";
import { SECTIONS } from "@/data/site";

type Node = { readonly id: string; readonly label: string; readonly accent: string };

/**
 * Dashed ahead, solid behind, with a clickable node per scene. Hidden on phones. Case studies
 * pass their own sections as a reading path, where the nodes already passed stay lit.
 */
function SidePath({
  current,
  nodes = SECTIONS,
  label = "Stops along the path",
  litBehind = false,
}: {
  current: number;
  nodes?: readonly Node[];
  label?: string;
  litBehind?: boolean;
}) {
  const accent = nodes[current].accent;
  const walked = Math.min(1, current / (nodes.length - 1));
  return (
    <nav aria-label={label} data-page-fade className="absolute top-1/2 right-3 z-3 hidden -translate-y-1/2 flex-col items-center compact:flex">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[22px] bottom-[22px] left-1/2 -ml-[0.5px] w-px bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.38)_0_3px,rgba(255,255,255,0)_3px_9px)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[22px] left-1/2 -ml-[0.5px] w-px transition-[height,background-color] duration-700 ease-enter"
        style={{ height: `calc((100% - 44px) * ${walked})`, background: `linear-gradient(var(--color-accent-gold), ${accent})`, boxShadow: `0 0 6px ${accent}` }}
      />
      {nodes.map((section, j) => {
        const on = j === current;
        const lit = on || (litBehind && j < current);
        return (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-label={section.label}
            aria-current={on ? "step" : undefined}
            title={section.label}
            className="group relative z-1 flex size-11 items-center justify-center focus-visible:-outline-offset-10 focus-visible:rounded-pill"
          >
            <span
              className="block rounded-pill transition-all duration-700 ease-enter group-hover:scale-160 group-hover:!bg-white"
              style={{
                width: on ? 10 : 5,
                height: on ? 10 : 5,
                background: lit ? section.accent : "rgba(255,255,255,0.5)",
                boxShadow: on ? `0 0 10px ${section.accent}` : "none",
              }}
            />
          </a>
        );
      })}
    </nav>
  );
}

/** re-renders only when its own props change, not on every step of the walk */
export default memo(SidePath);
