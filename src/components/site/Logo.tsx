import markAsset from "@/assets/zylo-mark.png.asset.json";
import logoAsset from "@/assets/zylo-logo.png.asset.json";

// Dark surfaces: the Z mark with a white wordmark (the kit's wordmark is navy and unreadable on ink).
// Light surfaces: the full logo from the kit.
export const Logo = ({ dark = true, compact = false }: { dark?: boolean; compact?: boolean }) =>
  dark ? (
    <span className="flex items-center gap-2.5" data-testid="brand-logo">
      <img src={markAsset.url} alt={compact ? "Zylo AI Lab" : ""} width={370} height={237} className="h-8 w-auto shrink-0" />
      <span className={`font-display text-lg font-semibold tracking-tight text-white ${compact ? "max-[379px]:hidden" : ""}`}>
        Zylo <span className="text-aqua">AI Lab</span>
      </span>
    </span>
  ) : (
    <img src={logoAsset.url} alt="Zylo AI Lab" width={600} height={122} className="h-9 w-auto" data-testid="brand-logo" />
  );
