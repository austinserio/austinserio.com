export default function ScrollCue({ shown }: { shown: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="t-cue pointer-events-none absolute bottom-[26px] left-1/2 z-1 flex -translate-x-1/2 flex-col items-center gap-2 whitespace-nowrap text-text-secondary transition-opacity delay-[600ms] duration-700 ease-enter text-shadow-[0_1px_10px_rgba(4,6,14,0.9)]"
      style={{ opacity: shown ? 1 : 0 }}
    >
      Scroll to walk
      <span className="box-content block size-[9px] [transform:rotate(45deg)] animate-bob border-r-[1.5px] border-b-[1.5px] border-white/85" />
    </div>
  );
}
