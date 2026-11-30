import { AlertTriangle, CheckCircle2, ShieldAlert, HelpCircle } from "lucide-react";
import type { Verdict } from "@/lib/types";

interface VerdictStampProps {
  verdict: Verdict | string;
  size?: "sm" | "md" | "lg";
}

const VERDICT_CONFIG: Record<
  Verdict,
  {
    label: string;
    classes: string;
    Icon: typeof CheckCircle2;
  }
> = {
  VERIFIED: {
    label: "Verified",
    classes: "border-[#a7f3d0] bg-[#ecfdf5] text-[#059669]",
    Icon: CheckCircle2,
  },
  CAUTION: {
    label: "Caution",
    classes: "border-[#fde68a] bg-[#fffbeb] text-[#d97706]",
    Icon: AlertTriangle,
  },
  FLAGGED: {
    label: "Flagged",
    classes: "border-[#fecaca] bg-[#fef2f2] text-[#dc2626]",
    Icon: ShieldAlert,
  },
};

/** Defensive fallback: a corrupt/unknown verdict renders a neutral
 *  "Unrated" stamp instead of crashing on `cfg.Icon`. */
const FALLBACK_CONFIG = {
  label: "Unrated",
  classes: "border-[var(--ink-muted)] bg-[var(--bg-raised)] text-[var(--ink-muted)]",
  Icon: HelpCircle,
};

export function VerdictStamp({ verdict, size = "sm" }: VerdictStampProps) {
  const cfg =
    verdict in VERDICT_CONFIG
      ? VERDICT_CONFIG[verdict as Verdict]
      : FALLBACK_CONFIG;
  const Icon = cfg.Icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${cfg.classes} ${
        size === "lg"
          ? "px-4 py-2 text-[16px] tracking-wide uppercase"
          : size === "md"
            ? "px-3 py-1 text-[12px]"
            : "px-2.5 py-0.5 text-[11px]"
      }`}
    >
      <Icon
        className={size === "lg" ? "h-5 w-5 shrink-0" : "h-3 w-3 shrink-0"}
        strokeWidth={2}
      />
      <span>{cfg.label}</span>
    </span>
  );
}
