import { AlertTriangle, CheckCircle2, ShieldAlert } from "lucide-react";
import type { Verdict } from "@/lib/types";

interface VerdictStampProps {
  verdict: Verdict;
  size?: "sm" | "md";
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

export function VerdictStamp({ verdict, size = "sm" }: VerdictStampProps) {
  const { label, classes, Icon } = VERDICT_CONFIG[verdict];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium ${classes} ${
        size === "md" ? "px-3 py-1 text-[12px]" : "px-2.5 py-0.5 text-[11px]"
      }`}
    >
      <Icon className="h-3 w-3 shrink-0" strokeWidth={2} />
      {label}
    </span>
  );
}
