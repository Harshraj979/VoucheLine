import { Shield, Check } from "lucide-react";

/** Shared left brand panel for the login and signup pages — one copy,
 *  one look. Ink background, Fraunces headline, cobalt checks. */

const FEATURES = [
  "5-pillar verification scoring",
  "Corporate registration checks",
  "Live website signal analysis",
  "Complaint log tracking",
];

export const DISPLAY_FONT =
  "var(--font-fraunces), Georgia, 'Times New Roman', serif";
export const MONO_FONT = "var(--font-ibm-plex-mono), ui-monospace, monospace";

export const LABEL_STYLE: React.CSSProperties = {
  fontFamily: MONO_FONT,
  fontSize: 11,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

export function AuthPanel() {
  return (
    <div
      className="hidden lg:flex lg:w-[480px] lg:flex-col lg:justify-between lg:p-10"
      style={{ background: "#1c1a17" }}
    >
      {/* Logo */}
      <div className="flex items-center gap-3">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-md"
          style={{ background: "#f5f2eb" }}
        >
          <Shield className="h-5 w-5 text-[#1c1a17]" strokeWidth={2} />
        </div>
        <span className="text-[18px] font-semibold text-[#f5f2eb]">
          Vouchline
        </span>
      </div>

      {/* Hero text */}
      <div>
        <p className="text-[rgba(245,242,235,0.6)]" style={LABEL_STYLE}>
          Internship verification
        </p>
        <h1
          className="mt-4 text-[#f5f2eb]"
          style={{
            fontFamily: DISPLAY_FONT,
            fontSize: 44,
            letterSpacing: "-0.02em",
            lineHeight: 1.1,
          }}
        >
          Trust before you
          <br />
          accept the offer.
        </h1>
        <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[rgba(245,242,235,0.7)]">
          Vouchline scores internship organizations across registration,
          website legitimacy, and historical complaints — so you can decide
          with confidence.
        </p>

        <ul className="mt-8 space-y-3">
          {FEATURES.map((f) => (
            <li key={f} className="flex items-center gap-3">
              <Check
                className="h-4 w-4 shrink-0"
                style={{ color: "#2b44e7" }}
                strokeWidth={2.5}
              />
              <span className="text-[14px] text-[rgba(245,242,235,0.85)]">
                {f}
              </span>
            </li>
          ))}
        </ul>
      </div>

      {/* Footer */}
      <p className="text-[12px] text-[rgba(245,242,235,0.5)]">
        © 2025 Vouchline. Internship Verification Registry.
      </p>
    </div>
  );
}
