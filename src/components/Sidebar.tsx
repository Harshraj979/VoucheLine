"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, LayoutGrid, PlusCircle, Settings } from "lucide-react";
import { LogoutButton } from "./LogoutButton";

const NAV = [
  { href: "/", label: "Registry", icon: LayoutGrid },
  { href: "/organizations/new", label: "New Audit", icon: PlusCircle },
];

export function Sidebar({ userName }: { userName: string }) {
  const path = usePathname();

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-mark">
          <Shield className="h-4 w-4 text-white" strokeWidth={2} />
        </div>
        <span className="sidebar-logo-text">Vouchline</span>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        <span className="nav-label">Menu</span>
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
          <div
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{ background: "#0d9488" }}
          >
            {userName.charAt(0).toUpperCase()}
          </div>
          <span className="truncate text-[12px] font-medium text-[#94a3b8]">
            {userName}
          </span>
        </div>
        <LogoutButton name="" compact />
      </div>
    </aside>
  );
}
