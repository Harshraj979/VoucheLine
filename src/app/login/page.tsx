"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, ArrowRight, Check, Eye, EyeOff } from "lucide-react";

const FEATURES = [
  "5-pillar verification scoring",
  "Corporate registration checks",
  "Live website signal analysis",
  "Complaint log tracking",
];

const DISPLAY_FONT = "var(--font-fraunces), Georgia, 'Times New Roman', serif";
const MONO_FONT = "var(--font-ibm-plex-mono), ui-monospace, monospace";

const LABEL_STYLE: React.CSSProperties = {
  fontFamily: MONO_FONT,
  fontSize: 11,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Login failed");
        return;
      }

      router.push("/");
      router.refresh();
    } catch {
      setError("Network error — check your connection");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left — ink brand panel */}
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
          <p
            className="text-[rgba(245,242,235,0.6)]"
            style={LABEL_STYLE}
          >
            Internship verification
          </p>
          <h1
            className="mt-4 text-[#f5f2eb]"
            style={{ fontFamily: DISPLAY_FONT, fontSize: 44, letterSpacing: "-0.02em", lineHeight: 1.1 }}
          >
            Trust before you<br />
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

      {/* Right — form */}
      <div className="flex flex-1 items-center justify-center bg-[var(--bg-page)] px-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-md"
              style={{ background: "var(--ink-primary)" }}
            >
              <Shield className="h-5 w-5 text-[var(--bg-page)]" strokeWidth={2} />
            </div>
            <span className="text-[18px] font-semibold text-[var(--ink-primary)]">
              Vouchline
            </span>
          </div>

          <h2
            className="text-[var(--ink-primary)]"
            style={{ fontFamily: DISPLAY_FONT, fontSize: 28, letterSpacing: "-0.02em", lineHeight: 1.15 }}
          >
            Sign in
          </h2>
          <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
            Enter your credentials to access the registry
          </p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[var(--ink-secondary)]"
                style={LABEL_STYLE}
              >
                Email address
              </label>
              <input
                id="email"
                type="email"
                required
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@organization.com"
                className="input"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[var(--ink-secondary)]"
                style={LABEL_STYLE}
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <Eye className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-md border border-[var(--negative-border)] bg-[var(--negative-bg)] px-3.5 py-2.5 text-[13px] text-[var(--negative)]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-2.5 text-[14px]"
            >
              {loading ? (
                "Signing in..."
              ) : (
                <>
                  Sign in
                  <ArrowRight className="h-4 w-4" strokeWidth={2} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
