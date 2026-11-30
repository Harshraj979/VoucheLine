"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, LayoutGrid, PlusCircle } from "lucide-react";
import { LogoutButton } from "./LogoutButton";

const NAV = [
  { href: "/", label: "Registry", icon: LayoutGrid },
  { href: "/organizations/new", label: "New Audit", icon: PlusCircle },
];

const MONO_FONT = "var(--font-ibm-plex-mono), ui-monospace, monospace";

export function Sidebar({ userName }: { userName: string }) {
  const path = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div
          className="sidebar-logo-mark"
          style={{ background: "var(--ink-primary)", borderRadius: 6 }}
        >
          <Shield className="h-4 w-4 text-[var(--bg-page)]" strokeWidth={2} />
        </div>
        <span className="sidebar-logo-text">Vouchline</span>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <span
          className="nav-label"
          style={{ fontFamily: MONO_FONT, fontSize: 11, letterSpacing: "0.08em", textTransform: "uppercase" }}
        >
          Menu
        </span>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? path === "/" ||
                (path.startsWith("/organizations/") &&
                  !path.startsWith("/organizations/new"))
              : path === href;
          return (
            <Link
              key={href}
              href={href}
              className={`nav-link ${active ? "active" : ""}`}
            >
              <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="mb-3 flex items-center gap-2 px-2">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--bg-raised)] text-[11px] font-semibold text-[var(--ink-secondary)]">
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="truncate text-[12px] font-medium text-[var(--ink-secondary)]">
            {userName}
          </span>
        </div>
        <LogoutButton name="" compact />
      </div>
    </aside>
  );
}
