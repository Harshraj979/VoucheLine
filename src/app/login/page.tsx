"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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

      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Login failed");
        setLoading(false);
        return;
      }

      router.push("/");
    } catch {
      setError("Network error — check your connection");
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--bg-page)] px-4">
      <div className="w-full max-w-sm">
        {/* Wordmark */}
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-md border-[2px] border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#fdfbf7]">
            <Shield className="h-5 w-5" strokeWidth={1.75} />
          </div>
          <span className="font-display text-[20px] font-extrabold tracking-tight">
            Vouchline
          </span>
        </div>

        <div className="nb-card p-6 shadow-[4px_4px_0_var(--ink-primary)]">
          <h1 className="font-display text-[22px] font-bold leading-tight">
            Sign in
          </h1>
          <p className="mt-1 text-[13px] text-[var(--ink-secondary)]">
            Verification registry — restricted access
          </p>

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
                placeholder="admin@vouchline.local"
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
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border-[1.5px] border-[var(--ink-primary)] bg-[var(--bg-page)] px-3 py-2.5 text-[14px] outline-none focus:border-[var(--accent)]"
              />
            </div>

            {error && (
              <p className="rounded-lg border border-[#dc2626]/30 bg-[#fef2f2] px-3 py-2 text-[13px] text-[#dc2626]">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="nb-button-primary w-full py-2.5 text-[14px] font-medium disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-4 text-[12px] text-[var(--ink-muted)]">
            Default credentials: <span className="font-mono-tabular">admin@vouchline.local</span> /&nbsp;
            <span className="font-mono-tabular">admin1234</span>
          </p>
        </div>
      </div>
    </div>
  );
}
