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
  borderClass: "border-[var(--ink-muted)]",
  textClass: "text-[var(--ink-muted)]",
  bgClass: "bg-[var(--bg-raised)]",
  Icon: HelpCircle,
};

export function VerdictStamp({ verdict, size = "sm" }: VerdictStampProps) {
<<<<<<< HEAD
  const { label, classes, Icon } = VERDICT_CONFIG[verdict];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${classes} ${
        size === "md" ? "px-3 py-1 text-[12px]" : "px-2.5 py-0.5 text-[11px]"
      }`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2} />
      {label}
=======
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
    </span>
  );
}
