"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

interface LogoutButtonProps {
  name: string;
  compact?: boolean;
}

export function LogoutButton({ name, compact = false }: LogoutButtonProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (!res.ok) {
        setError("Sign out failed — please try again.");
        return;
      }
      router.push("/login");
      router.refresh();
    } catch {
      setError("Sign out failed — please try again.");
    } finally {
      setPending(false);
    }
  }

  if (compact) {
    return (
      <div>
        <button
          type="button"
          onClick={handleLogout}
          disabled={pending}
          aria-busy={pending}
          className="flex w-full items-center gap-2 px-2 py-2 text-[12px] font-medium text-[var(--ink-secondary)] transition-colors hover:text-[var(--ink-primary)] disabled:opacity-40"
        >
          <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
          {pending ? "Signing out…" : "Sign out"}
        </button>
        {error && (
          <p role="alert" className="px-2 pt-1 text-[11px] text-[var(--negative)]">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {name && (
        <span className="hidden text-[13px] text-[var(--ink-muted)] sm:block">
          {name}
        </span>
      )}
      {error && (
        <span role="alert" className="hidden text-[12px] text-[var(--negative)] md:block">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={handleLogout}
        disabled={pending}
        aria-busy={pending}
        className="btn-ghost disabled:opacity-40"
        title="Sign out"
      >
        <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="hidden sm:inline">
          {pending ? "Signing out…" : "Sign out"}
        </span>
      </button>
    </div>
  );
}
