"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Bell, Menu } from "lucide-react";
import Link from "next/link";

function titleFromPath(pathname: string): string {
  const seg = pathname.split("/").filter(Boolean);
  if (seg.length < 2) return "Dashboard";
  const last = seg[seg.length - 1];
  if (last.length > 20) return titleFromPath("/" + seg.slice(0, -1).join("/"));
  const map: Record<string, string> = {
    dashboard: "Dashboard", requests: "Requests", new: "New Request",
    messages: "Messages", addresses: "Addresses", notifications: "Notifications",
    reviews: "Reviews", profile: "Profile", services: "Services",
    "service-area": "Service Area", verification: "Verification",
    settings: "Settings", users: "Users", nurses: "Nurses",
    verifications: "Verifications", categories: "Categories", reports: "Reports",
  };
  return map[last] ?? last.charAt(0).toUpperCase() + last.slice(1);
}

export function AppHeader({ onMenuToggle }: { onMenuToggle?: () => void }) {
  const pathname  = usePathname();
  const { user }  = useAuth();
  const title     = titleFromPath(pathname);
  const notifHref = `/${user?.role}/notifications`;

  return (
    <header style={{
      height: 56, backgroundColor: "var(--surface)",
      borderBottom: "1px solid var(--border)",
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 20px", position: "sticky", top: 0, zIndex: 10, flexShrink: 0, gap: 12,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <button
          className="hamburger-btn"
          onClick={onMenuToggle}
          aria-label="Open menu"
          style={{
            background: "none", border: "none", cursor: "pointer",
            color: "var(--text-2)", padding: 6, borderRadius: 8,
            alignItems: "center",
          }}
        >
          <Menu size={20} />
        </button>
        <h1 style={{ fontSize: 16, fontWeight: 600, color: "var(--text)", letterSpacing: "-0.01em" }}>
          {title}
        </h1>
      </div>
      <Link
        href={notifHref}
        style={{
          width: 34, height: 34, borderRadius: 8,
          display: "flex", alignItems: "center", justifyContent: "center",
          color: "var(--text-3)", transition: "background 0.12s", textDecoration: "none", flexShrink: 0,
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--bg)"; }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
      >
        <Bell size={17} />
      </Link>
    </header>
  );
}
