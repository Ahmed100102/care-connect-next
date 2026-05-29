"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar } from "@/components/ui/Avatar";
import {
  LayoutDashboard, ClipboardList, MessageCircle, User, MapPin, Bell,
  Star, Settings, Wrench, ShieldCheck, Users, Tag, Flag, LogOut,
  Stethoscope, Heart, Search, X, LucideIcon,
} from "lucide-react";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  dividerBefore?: boolean;
}

const customerNav: NavItem[] = [
  { href: "/marketplace",            label: "Find Nurses",    icon: Search },
  { href: "/customer/dashboard",     label: "Dashboard",      icon: LayoutDashboard, dividerBefore: true },
  { href: "/customer/requests",      label: "My Requests",    icon: ClipboardList },
  { href: "/customer/messages",      label: "Messages",       icon: MessageCircle },
  { href: "/customer/notifications", label: "Notifications",  icon: Bell },
  { href: "/customer/addresses",     label: "Addresses",      icon: MapPin, dividerBefore: true },
  { href: "/customer/reviews",       label: "Reviews",        icon: Star },
  { href: "/customer/profile",       label: "Profile",        icon: User },
];

const nurseNav: NavItem[] = [
  { href: "/nurse/dashboard",     label: "Dashboard",     icon: LayoutDashboard },
  { href: "/nurse/requests",      label: "Requests",      icon: ClipboardList },
  { href: "/nurse/messages",      label: "Messages",      icon: MessageCircle },
  { href: "/nurse/notifications", label: "Notifications", icon: Bell, dividerBefore: true },
  { href: "/nurse/profile",       label: "My Profile",    icon: User, dividerBefore: true },
  { href: "/nurse/services",      label: "Services",      icon: Wrench },
  { href: "/nurse/service-area",  label: "Service Area",  icon: MapPin },
  { href: "/nurse/verification",  label: "Verification",  icon: ShieldCheck },
  { href: "/nurse/reviews",       label: "Reviews",       icon: Star },
  { href: "/nurse/settings",      label: "Settings",      icon: Settings },
];

const adminNav: NavItem[] = [
  { href: "/admin/dashboard",     label: "Dashboard",     icon: LayoutDashboard },
  { href: "/admin/users",         label: "Users",         icon: Users },
  { href: "/admin/nurses",        label: "Nurses",        icon: Stethoscope },
  { href: "/admin/verifications", label: "Verifications", icon: ShieldCheck },
  { href: "/admin/categories",    label: "Categories",    icon: Tag, dividerBefore: true },
  { href: "/admin/reports",       label: "Reports",       icon: Flag },
  { href: "/admin/settings",      label: "Settings",      icon: Settings },
];

const roleNav: Record<string, NavItem[]>   = { customer: customerNav, nurse: nurseNav, admin: adminNav };
const roleLabel: Record<string, string>    = { customer: "Patient",   nurse: "Nurse",  admin: "Admin"  };

const roleAccent: Record<string, string> = {
  customer: "var(--primary)",
  nurse:    "#CF7B28",
  admin:    "#2563EB",
};

const roleActiveBg: Record<string, string> = {
  customer: "rgba(14,124,110,0.18)",
  nurse:    "rgba(207,123,40,0.18)",
  admin:    "rgba(37,99,235,0.18)",
};

export function Sidebar({ isOpen = false, onClose }: { isOpen?: boolean; onClose?: () => void }) {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const nav      = roleNav[user?.role ?? "customer"] ?? [];
  const accent   = roleAccent[user?.role ?? "customer"];
  const activeBg = roleActiveBg[user?.role ?? "customer"];

  const isActive = (item: NavItem) =>
    item.href === "/marketplace"
      ? pathname.startsWith("/marketplace") || pathname.startsWith("/nurses")
      : pathname === item.href ||
        (item.href !== `/${user?.role}/dashboard` && pathname.startsWith(item.href));

  return (
    <aside
      className={`app-sidebar${isOpen ? " sidebar-open" : ""}`}
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--sidebar-bg)",
        borderRight: "1px solid rgba(255,255,255,0.05)",
        overflow: "hidden",
      }}
    >
      {/* Logo + role pill + mobile close */}
      <div style={{ padding: "18px 16px 14px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
          <div style={{
            width: 32, height: 32, borderRadius: 10,
            background: `linear-gradient(135deg, ${accent}, ${accent}bb)`,
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
          }}>
            <Heart size={16} color="#fff" strokeWidth={2.5} />
          </div>
          <span style={{ fontWeight: 700, fontSize: 15, color: "#FFFFFF", letterSpacing: "-0.02em", flex: 1 }}>
            CareConnect
          </span>
          {/* Close button — only visible on mobile */}
          <button
            className="hamburger-btn"
            onClick={onClose}
            aria-label="Close menu"
            style={{
              background: "none", border: "none", cursor: "pointer",
              color: "var(--sidebar-text)", padding: 4, borderRadius: 6,
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>

        {/* Role badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          backgroundColor: `${accent}22`,
          border: `1px solid ${accent}44`,
          borderRadius: 6, padding: "3px 10px",
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", backgroundColor: accent, flexShrink: 0 }} />
          <span style={{ fontSize: 11, fontWeight: 600, color: accent, letterSpacing: "0.04em" }}>
            {roleLabel[user?.role ?? ""] ?? "User"}
          </span>
        </div>
      </div>

      {/* Nav items */}
      <nav style={{ flex: 1, padding: "8px 10px", overflowY: "auto", display: "flex", flexDirection: "column", gap: 1 }}>
        {nav.map((item) => {
          const active = isActive(item);
          const Icon = item.icon;
          const isMarketplaceLink = item.href === "/marketplace";

          return (
            <React.Fragment key={item.href}>
              {item.dividerBefore && (
                <div style={{ height: 1, backgroundColor: "rgba(255,255,255,0.06)", margin: "6px 4px" }} />
              )}
              <Link
                href={item.href}
                onClick={() => onClose?.()}
                style={{
                  display: "flex", alignItems: "center", gap: 9,
                  padding: "8px 10px", borderRadius: 8,
                  fontSize: 13,
                  fontWeight: active ? 600 : 400,
                  color: active ? "#FFFFFF" : isMarketplaceLink ? accent : "var(--sidebar-text)",
                  backgroundColor: active ? activeBg : "transparent",
                  textDecoration: "none",
                  transition: "background 0.12s, color 0.12s",
                  border: isMarketplaceLink && !active ? `1px solid ${accent}33` : "1px solid transparent",
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.backgroundColor = isMarketplaceLink ? `${accent}18` : "rgba(255,255,255,0.05)";
                    (e.currentTarget as HTMLElement).style.color = isMarketplaceLink ? accent : "#d0d8e0";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    (e.currentTarget as HTMLElement).style.backgroundColor = "transparent";
                    (e.currentTarget as HTMLElement).style.color = isMarketplaceLink ? accent : "var(--sidebar-text)";
                  }
                }}
              >
                <Icon size={15} strokeWidth={2} />
                {item.label}
              </Link>
            </React.Fragment>
          );
        })}
      </nav>

      {/* User + logout */}
      <div style={{
        padding: "12px 10px",
        borderTop: "1px solid rgba(255,255,255,0.06)",
        display: "flex", alignItems: "center", gap: 9,
      }}>
        <Avatar name={user?.name} size={30} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
            {user?.name}
          </p>
          <p style={{ fontSize: 11, color: "var(--sidebar-text)" }}>
            {roleLabel[user?.role ?? ""] ?? user?.role}
          </p>
        </div>
        <button
          onClick={logout}
          title="Sign out"
          style={{
            background: "none", border: "none", cursor: "pointer",
            padding: 5, borderRadius: 6, color: "var(--sidebar-text)",
            display: "flex", alignItems: "center", flexShrink: 0,
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.color = "#EF4444"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.color = "var(--sidebar-text)"; }}
        >
          <LogOut size={14} />
        </button>
      </div>
    </aside>
  );
}
