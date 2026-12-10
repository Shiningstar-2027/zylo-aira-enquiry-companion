export const Logo = ({ dark = true, compact = false }: { dark?: boolean; compact?: boolean }) => (
  <span className="flex items-center gap-2.5" data-testid="brand-logo">
    <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-aqua font-display text-lg leading-none font-extrabold text-ink">
      Z
      <span className="pulse-dot absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-ink bg-aqua" />
    </span>
    <span className={`font-display text-lg font-semibold tracking-tight ${compact ? "max-[379px]:hidden" : ""} ${dark ? "text-white" : "text-ink"}`}>
      Zylo <span className="text-aqua">AI Lab</span>
    </span>
  </span>
);
