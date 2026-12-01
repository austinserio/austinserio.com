"use client";

import { useEffect, useRef, useState } from "react";
import snapshot from "@/data/snapshot.json";
import { STATE_NAMES } from "@/data/states";
import paths from "@/data/usa-states.paths.json";

const API = "https://policy.urbanindigenouscollective.org/api/v1/states";
const TIMEOUT_MS = 7000;

type StateData = Record<string, [category: string, billCount: number]>;

const FILL: Record<string, string> = {
  passed: "var(--color-map-passed)",
  passedAdditional: "var(--color-map-passed-pending)",
  pending: "url(#mmip-pending)",
  failedAdditional: "url(#mmip-failed)",
  failed: "url(#mmip-failed)",
};
const LABEL: Record<string, string> = {
  passed: "Passed",
  passedAdditional: "Passed, more pending",
  pending: "Pending",
  failedAdditional: "Failed, more pending",
  failed: "Failed",
};

const describe = (data: StateData, code: string) => {
  const name = STATE_NAMES[code] ?? code;
  const entry = data[code];
  if (!entry) return `${name} · no live policies yet`;
  const [category, count] = entry;
  return `${name} · ${count} ${count === 1 ? "policy" : "policies"} · ${LABEL[category] ?? category}`;
};

/** Reads the tracker's response; returns null if it is not the expected shape. */
function parse(body: unknown): StateData | null {
  const states = (body as { states?: Record<string, { category?: unknown; billCount?: unknown }> } | null)?.states;
  if (!states || typeof states !== "object") return null;
  const result: StateData = {};
  for (const [code, value] of Object.entries(states)) {
    if (typeof value?.category === "string" && typeof value.billCount === "number") result[code] = [value.category, value.billCount];
  }
  return Object.keys(result).length ? result : null;
}

const codes = Object.keys(paths) as (keyof typeof paths)[];

export default function PolicyMap({ active }: { active: boolean }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [data, setData] = useState(snapshot.states as unknown as StateData);
  const [live, setLive] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  /** per-state reveal delay so fills sweep west to east */
  const [delays, setDelays] = useState<Record<string, number>>({});

  // Pull the tracker's public API; the snapshot stays on error or after 7s.
  useEffect(() => {
    const abort = new AbortController();
    const timeout = window.setTimeout(() => abort.abort(), TIMEOUT_MS);
    fetch(API, { signal: abort.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
      .then((body) => {
        const next = parse(body);
        if (!next) return;
        setData(next);
        setLive(true);
      })
      .catch(() => {})
      .finally(() => clearTimeout(timeout));
    return () => {
      clearTimeout(timeout);
      abort.abort();
    };
  }, []);

  useEffect(() => {
    const next: Record<string, number> = {};
    svgRef.current?.querySelectorAll<SVGGElement>("[data-state]").forEach((group) => {
      const box = group.getBBox();
      next[group.dataset.state!] = 0.15 + ((box.x + box.width / 2) / 1133) * 1.1;
    });
    setDelays(next);
  }, []);

  // leaving the stop clears the selection
  const [wasActive, setWasActive] = useState(active);
  if (active !== wasActive) {
    setWasActive(active);
    if (!active) {
      setSelected(null);
      setHovered(null);
    }
  }

  // a tap anywhere off a state, or leaving the window, clears it too
  useEffect(() => {
    if (!selected) return;
    const onDown = (ev: PointerEvent) => {
      const state = (ev.target as Element).closest?.("[data-state]");
      if (state && svgRef.current?.contains(state)) return;
      setSelected(null);
      setHovered(null);
    };
    const onBlur = () => {
      setSelected(null);
      setHovered(null);
    };
    document.addEventListener("pointerdown", onDown, true);
    window.addEventListener("blur", onBlur);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("blur", onBlur);
    };
  }, [selected]);

  const shown = hovered ?? selected;

  return (
    <div className="relative w-full compact:w-[640px] compact:max-w-full">
      <svg
        ref={svgRef}
        viewBox="0 0 1133 608"
        role="img"
        aria-label="US map of MMIP policy status by state"
        className="block h-auto w-full overflow-visible"
        onPointerLeave={() => setHovered(null)}
      >
        <defs>
          <pattern id="mmip-pending" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="14" height="14" className="fill-map-passed-pending" />
            <rect width="5" height="14" className="fill-map-passed" />
          </pattern>
          <pattern id="mmip-failed" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="9" height="9" className="fill-map-failed" />
            <rect width="3" height="9" className="fill-map-failed-pending" />
          </pattern>
        </defs>
        <g strokeWidth="1" strokeLinejoin="round">
          {codes.map((code) => {
            const entry = data[code];
            return (
              <g
                key={code}
                data-state={code}
                className="cursor-pointer transition-opacity duration-300 [&:hover>path]:stroke-white"
                style={{ opacity: selected && selected !== code ? 0.4 : 1 }}
                onPointerEnter={() => setHovered(code)}
                onClick={() => {
                  setSelected((current) => (current === code ? null : code));
                  setHovered(null);
                }}
              >
                {/* once a policy state fills, only its own dark border shows, as in board T's single path */}
                <path
                  d={paths[code]}
                  className="fill-map-empty"
                  stroke={entry && active ? "transparent" : "rgba(255,240,230,0.18)"}
                  style={{ transition: `stroke 0s linear ${entry && active ? (delays[code] ?? 0).toFixed(2) : 0}s` }}
                />
                {entry ? (
                  <path
                    d={paths[code]}
                    fill={FILL[entry[0]] ?? "var(--color-map-empty)"}
                    stroke="rgba(6,8,20,0.85)"
                    style={{
                      opacity: active ? 1 : 0,
                      filter: "drop-shadow(0 0 5px rgba(63,191,167,0.35))",
                      transition: `opacity 0.3s ease ${active ? (delays[code] ?? 0).toFixed(2) : 0}s`,
                    }}
                  />
                ) : null}
              </g>
            );
          })}
        </g>
      </svg>
      <div className="flex items-center justify-between gap-3 px-1 pt-2.5 font-display text-[13px] text-text-secondary text-shadow-[0_1px_10px_rgba(4,6,14,0.9)]">
        <span aria-live="polite" className="font-medium text-white">
          {shown ? describe(data, shown) : "Hover or tap a state"}
        </span>
        <span className="flex items-center gap-3">
          <span className="flex items-center gap-[5px]">
            <i aria-hidden="true" className="size-[9px] rounded-pill bg-map-passed" />
            Passed
          </span>
          <span className="flex items-center gap-[5px]">
            <i aria-hidden="true" className="size-[9px] rounded-pill bg-[repeating-linear-gradient(45deg,var(--color-map-failed-pending)_0_1.5px,var(--color-map-failed)_1.5px_3.5px)]" />
            Failed
          </span>
          {live ? (
            <span className="flex items-center gap-[5px]">
              <i aria-hidden="true" className="size-1.5 rounded-pill bg-white/70" />
              Live
            </span>
          ) : null}
        </span>
      </div>
      {/* the same information for screen readers and keyboards */}
      <ul className="sr-only" aria-label="MMIP policy status by state">
        {Object.keys(data)
          .sort((a, b) => (STATE_NAMES[a] ?? a).localeCompare(STATE_NAMES[b] ?? b))
          .map((code) => (
            <li key={code}>{describe(data, code)}</li>
          ))}
      </ul>
    </div>
  );
}
