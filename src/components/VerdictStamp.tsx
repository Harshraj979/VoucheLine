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
    borderClass: string;
    textClass: string;
    bgClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  VERIFIED: {
    label: "Verified",
    borderClass: "border-[#15803d]",
    textClass: "text-[#15803d]",
    bgClass: "bg-[#f0fdf4]",
    Icon: CheckCircle2,
  },
  CAUTION: {
    label: "Caution",
    borderClass: "border-[#b45309]",
    textClass: "text-[#b45309]",
    bgClass: "bg-[#fffbeb]",
    Icon: AlertTriangle,
  },
  FLAGGED: {
    label: "Flagged",
    borderClass: "border-[#dc2626]",
    textClass: "text-[#dc2626]",
    bgClass: "bg-[#fef2f2]",
    Icon: ShieldAlert,
  },
};

/** Defensive fallback: a corrupt/unknown verdict renders a neutral
 *  "Unrated" stamp instead of crashing on `cfg.Icon`. */
const FALLBACK_CONFIG = {
  label: "Unrated",
  borderClass: "border-[var(--ink-muted)]",
  textClass: "text-[var(--ink-muted)]",
  bgClass: "bg-[var(--bg-raised)]",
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
      className={`inline-flex items-center gap-1.5 border-[1.5px] font-medium ${cfg.borderClass} ${cfg.textClass} ${cfg.bgClass} ${
        size === "lg"
          ? "rounded-lg px-4 py-2 text-[16px] tracking-wide uppercase"
          : size === "md"
            ? "rounded-md px-3 py-1 text-[13px]"
            : "rounded px-2 py-0.5 text-[12px]"
      }`}
    >
      <Icon
        className={size === "lg" ? "h-5 w-5 shrink-0" : "h-3.5 w-3.5 shrink-0"}
        strokeWidth={1.5}
      />
      <span>{cfg.label}</span>
    </span>
  );
}
