import type { Verdict } from "@/lib/types";

const VERDICT_CONFIG: Record<Verdict, { label: string; color: string }> = {
  VERIFIED: { label: "Verified", color: "var(--positive)" },
  CAUTION: { label: "Caution", color: "var(--warn)" },
  FLAGGED: { label: "Flagged", color: "var(--negative)" },
};

interface VerdictStampProps {
  verdict: Verdict | string;
  size?: "sm" | "md" | "lg";
}

const FRAUNCES = {
  fontFamily: "var(--font-fraunces), Georgia, 'Times New Roman', serif",
} as const;

/**
 * Editorial verdict: a Fraunces word with a small filled square dot in
 * the verdict colour. Large size adds a thin hairline underline. Only
 * the type size changes between sm and lg. An unknown verdict falls
 * back to muted "Unrated" text instead of crashing.
 */
export function VerdictStamp({ verdict, size = "sm" }: VerdictStampProps) {
  const cfg =
    verdict in VERDICT_CONFIG
      ? VERDICT_CONFIG[verdict as Verdict]
      : null;
  const color = cfg ? cfg.color : "var(--ink-muted)";
  const label = cfg ? cfg.label : "Unrated";
  const large = size === "lg";

  return (
    <span
      className={`inline-flex items-center gap-2 ${
        large ? "border-b border-[var(--hairline)] pb-1" : ""
      }`}
      style={{ ...FRAUNCES, letterSpacing: "-0.02em", color }}
    >
      <span
        aria-hidden="true"
        className={large ? "h-2.5 w-2.5 shrink-0" : "h-2 w-2 shrink-0"}
        style={{ backgroundColor: color }}
      />
      <span
        className={
          large ? "text-[20px] font-semibold leading-none" : "text-[13px] font-semibold leading-none"
        }
      >
        {label}
      </span>
    </span>
  );
}
