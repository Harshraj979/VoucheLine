"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

interface LogoutButtonProps {
  name: string;
  compact?: boolean;
}

export function LogoutButton({ name, compact = false }: LogoutButtonProps) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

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
      >
        <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="hidden sm:inline">Sign out</span>
      </button>
    </div>
  );
}
