"use client";

import React, { useEffect, useState } from "react";
import { adminApi, AdminStats } from "@/lib/api";
import { PageLoader } from "@/components/ui/Spinner";
import { Users, Stethoscope, ClipboardList, ShieldCheck, AlertTriangle, Activity } from "lucide-react";
import Link from "next/link";

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminApi.stats().then(setStats).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (!stats) return <div style={{ padding: 40, color: "var(--text-3)" }}>Failed to load stats.</div>;

  const cards = [
    { label: "Total users",            value: stats.totalUsers,           icon: <Users size={18} />,        color: "#2563EB", href: "/admin/users" },
    { label: "Total nurses",           value: stats.totalNurses,          icon: <Stethoscope size={18} />,  color: "#0E7C6E", href: "/admin/nurses" },
    { label: "Active nurses",          value: stats.activeNurses,         icon: <Activity size={18} />,     color: "#16A34A", href: "/admin/nurses" },
    { label: "Pending verifications",  value: stats.pendingVerifications, icon: <ShieldCheck size={18} />,  color: "#D97706", href: "/admin/verifications" },
    { label: "Total requests",         value: stats.totalRequests,        icon: <ClipboardList size={18} />, color: "#7C3AED", href: null },
    { label: "Open reports",           value: stats.openReports,          icon: <AlertTriangle size={18} />, color: "#B91C1C", href: "/admin/reports" },
  ];

  return (
    <div style={{ width: "100%" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>Admin Dashboard</h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>Platform overview</p>
      </div>

      <div className="stat-grid-3" style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {cards.map(c => (
          <StatCard key={c.label} {...c} />
        ))}
      </div>

      {/* Quick links */}
      <div style={{ marginTop: 32 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: "var(--text-2)", marginBottom: 14 }}>Quick actions</h3>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {[
            { label: "Manage users", href: "/admin/users" },
            { label: "Review verifications", href: "/admin/verifications" },
            { label: "Manage categories", href: "/admin/categories" },
            { label: "View reports", href: "/admin/reports" },
          ].map(l => (
            <Link key={l.href} href={l.href} style={{
              padding: "8px 16px", borderRadius: 9, border: "1px solid var(--border)",
              backgroundColor: "var(--surface)", fontSize: 13, fontWeight: 500,
              color: "var(--text)", textDecoration: "none", transition: "border-color 0.12s",
            }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--primary)"; }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, color, href }: { label: string; value: number; icon: React.ReactNode; color: string; href: string | null }) {
  const inner = (
    <div style={{
      backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 20px",
      display: "flex", alignItems: "flex-start", justifyContent: "space-between",
      transition: "border-color 0.12s, box-shadow 0.12s",
    }}
      onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = color; el.style.boxShadow = `0 2px 12px ${color}18`; }}
      onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "var(--border)"; el.style.boxShadow = "none"; }}
    >
      <div>
        <p style={{ fontSize: 12, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>{label}</p>
        <p style={{ fontSize: 32, fontWeight: 700, color, letterSpacing: "-0.03em", marginTop: 6 }}>{value}</p>
      </div>
      <div style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: `${color}15`, display: "flex", alignItems: "center", justifyContent: "center", color }}>
        {icon}
      </div>
    </div>
  );

  if (href) return <Link href={href} style={{ textDecoration: "none" }}>{inner}</Link>;
  return inner;
}
