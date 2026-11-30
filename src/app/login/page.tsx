"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
<<<<<<< HEAD
import { Shield, ArrowRight, CheckCircle2 } from "lucide-react";

const FEATURES = [
  "5-pillar verification scoring",
  "Corporate registration checks",
  "Live website signal analysis",
  "Complaint log tracking",
];
=======
import { Eye, EyeOff, Shield } from "lucide-react";
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354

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
<<<<<<< HEAD
      setError("Network error while signing in");
=======
      setError("Network error — check your connection");
    } finally {
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      {/* Left — dark brand panel */}
      <div
        className="hidden lg:flex lg:w-[480px] lg:flex-col lg:justify-between lg:p-10"
        style={{ background: "#0f172a" }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-lg"
            style={{ background: "#0d9488" }}
          >
            <Shield className="h-5 w-5 text-white" strokeWidth={2} />
          </div>
          <span className="text-[18px] font-semibold text-white">
            Vouchline
          </span>
        </div>

        {/* Hero text */}
        <div>
          <h1
            className="text-[32px] font-semibold leading-tight text-white"
            style={{ letterSpacing: "-0.02em" }}
          >
            Trust before you<br />
            accept the offer.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed" style={{ color: "#94a3b8" }}>
            Vouchline scores internship organizations across registration,
            website legitimacy, and historical complaints — so you can decide
            with confidence.
          </p>

<<<<<<< HEAD
          <ul className="mt-8 space-y-3">
            {FEATURES.map((f) => (
              <li key={f} className="flex items-center gap-3">
                <CheckCircle2
                  className="h-4 w-4 shrink-0"
                  style={{ color: "#0d9488" }}
                  strokeWidth={2}
                />
                <span className="text-[14px]" style={{ color: "#cbd5e1" }}>
                  {f}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Footer */}
        <p className="text-[12px]" style={{ color: "#475569" }}>
          © 2025 Vouchline. Internship Verification Registry.
        </p>
      </div>
=======
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[13px] font-medium"
              >
                Email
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
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[13px] font-medium"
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
                  placeholder="••••••••"
                  className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2.5 pr-10 text-[14px] outline-none focus:border-[var(--accent)]"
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
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354

      {/* Right — form */}
      <div className="flex flex-1 items-center justify-center bg-[#f8fafc] px-6">
        <div className="w-full max-w-sm">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ background: "#0f172a" }}
            >
<<<<<<< HEAD
              <Shield className="h-5 w-5 text-white" strokeWidth={2} />
            </div>
            <span className="text-[18px] font-semibold text-[var(--ink-primary)]">
              Vouchline
            </span>
          </div>

          <div className="card p-8">
            <h2 className="text-[22px] font-semibold text-[var(--ink-primary)]">
              Sign in
            </h2>
            <p className="mt-1 text-[13px] text-[var(--ink-muted)]">
              Enter your credentials to access the registry
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]"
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
                  placeholder="admin@vouchline.local"
                  className="input"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input"
                />
              </div>

              {error && (
                <div className="rounded-lg border border-[var(--negative-border)] bg-[var(--negative-bg)] px-3.5 py-2.5 text-[13px] text-[var(--negative)]">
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

          <p className="mt-6 text-center text-[12px] text-[var(--ink-muted)]">
            Default: <span className="font-mono">admin@vouchline.local</span>
          </p>
=======
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
        </div>
      </div>
    </div>
  );
}
