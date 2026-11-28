"use client";

import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function LogoutButton({ name }: { name: string }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-[13px] text-[var(--ink-secondary)] sm:block">
        {name}
      </span>
      <button
        type="button"
        onClick={handleLogout}
        className="nb-button-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium"
        title="Sign out"
      >
        <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
        <span className="hidden sm:inline">Sign out</span>
      </button>
    </div>
  );
}
