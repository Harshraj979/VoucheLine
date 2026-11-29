"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({ name }: { name: string }) {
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
      >
        <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="hidden sm:inline">
          {pending ? "Signing out…" : "Sign out"}
        </span>
      </button>
    </div>
  );
}
