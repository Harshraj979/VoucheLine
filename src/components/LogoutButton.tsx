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

<<<<<<< HEAD
  if (compact) {
    return (
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-[12px] font-medium text-[#94a3b8] transition-colors hover:bg-white/5 hover:text-[#f1f5f9]"
      >
        <LogOut className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
        Sign out
      </button>
    );
  }

  return (
    <div className="flex items-center gap-3">
      {name && (
        <span className="hidden text-[13px] text-[var(--ink-muted)] sm:block">
          {name}
        </span>
      )}
      <button
        type="button"
        onClick={handleLogout}
        className="btn-ghost"
=======
  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-[13px] text-[var(--ink-secondary)] sm:block">
        {name}
      </span>
      {error && (
        <span role="alert" className="hidden text-[12px] text-[#dc2626] md:block">
          {error}
        </span>
      )}
      <button
        type="button"
        onClick={handleLogout}
        disabled={pending}
        aria-busy={pending}
        className="nb-button-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium disabled:opacity-55"
        title="Sign out"
>>>>>>> 682e186bc7a2fddaabfb8ebf10985b9411758354
      >
        <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="hidden sm:inline">
          {pending ? "Signing out…" : "Sign out"}
        </span>
      </button>
    </div>
  );
}
