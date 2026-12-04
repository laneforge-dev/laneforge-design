import { cn } from "./cn";

export function Card({ active }: { active: boolean }) {
  return (
    <div
      className={cn(
        "rounded-md border border-line bg-surface text-text shadow-overlay transition-colors duration-150",
        "rounded-[var(--r-md)] rounded-[inherit] rounded-full rounded-none font-mono font-sans font-[550]",
        "bg-[color-mix(in_srgb,var(--accent)_40%,var(--surface))] text-[11px] max-[780px]:col-start-3",
        "data-[state=open]:animate-in drop-shadow-none duration-300 bg-brand/40",
        active && "bg-brand-soft text-brand-ink",
      )}
    >
      {/* guidelines-ignore: scrim until a --scrim token exists */}
      <div className="bg-black/40" />
      <div className="rounded-[6px]" /> {/* guidelines-ignore: matches native control */}
    </div>
  );
}

// Plain strings that only look like colours are fine outside class utilities.
const fallback = readToken("--bg", "#11110f");
