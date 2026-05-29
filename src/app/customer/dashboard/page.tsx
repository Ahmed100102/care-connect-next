"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { requests as reqApi, conversations as convApi, ServiceRequest, ConversationListItem } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { PageLoader } from "@/components/ui/Spinner";
import { timeAgo } from "@/lib/utils";
import {
  Plus, Search, ArrowRight, MessageCircle,
  ClipboardList, CheckCircle2, Clock, Heart,
} from "lucide-react";

export default function CustomerDashboardPage() {
  const { user } = useAuth();
  const [reqs, setReqs] = useState<ServiceRequest[]>([]);
  const [convs, setConvs] = useState<ConversationListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      reqApi.list({ page: 1, page_size: 5 }),
      convApi.list(),
    ]).then(([r, c]) => {
      setReqs(r.data);
      setConvs(c.slice(0, 5));
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const firstName = user?.name?.split(" ")[0] ?? "there";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const active = reqs.filter(r => ["pending", "accepted", "in_progress"].includes(r.status));
  const completed = reqs.filter(r => r.status === "completed");
  const unreadMsgs = convs.reduce((n, c) => n + (c.unreadCount ?? 0), 0);
  const activeReq = active[0] ?? null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>

      {/* ── Greeting ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em", color: "var(--text)" }}>
            {greeting}, {firstName} 👋
          </h1>
          <p style={{ fontSize: 14, color: "var(--text-3)", marginTop: 5 }}>
            Here's what's happening with your care today.
          </p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <Link href="/marketplace" style={{
            display: "inline-flex", alignItems: "center", gap: 7,
            padding: "9px 18px", borderRadius: 10,
            backgroundColor: "var(--bg)", border: "1px solid var(--border)",
            color: "var(--text)", fontSize: 13, fontWeight: 600, textDecoration: "none",
          }}>
            <Search size={14} /> Browse nurses
          </Link>
          <Link href="/customer/requests/new" style={{
            display: "inline-flex", alignItems: "center", gap: 7,
            padding: "9px 18px", borderRadius: 10,
            backgroundColor: "var(--primary)", color: "white",
            fontSize: 13, fontWeight: 600, textDecoration: "none",
          }}>
            <Plus size={14} /> New request
          </Link>
        </div>
      </div>

      {/* ── Active care banner ── */}
      {activeReq ? (
        <Link href={`/customer/requests/${activeReq.id}`} style={{ textDecoration: "none" }}>
          <div style={{
            background: "linear-gradient(135deg, #062f2a 0%, #0E7C6E 100%)",
            borderRadius: 16, padding: "24px 28px",
            display: "flex", alignItems: "center", justifyContent: "space-between",
            gap: 20, flexWrap: "wrap",
            boxShadow: "0 4px 20px rgba(14,124,110,0.25)",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 14,
                backgroundColor: "rgba(255,255,255,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Heart size={22} color="white" />
              </div>
              <div>
                <p style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 4 }}>
                  Active care request
                </p>
                <p style={{ fontSize: 16, fontWeight: 700, color: "white", letterSpacing: "-0.01em" }}>
                  {activeReq.title}
                </p>
                <p style={{ fontSize: 12, color: "rgba(255,255,255,0.65)", marginTop: 4 }}>
                  {activeReq.nurseProfile?.user?.name
                    ? `Nurse: ${activeReq.nurseProfile.user.name}`
                    : "Waiting for nurse response"
                  }
                </p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Badge status={activeReq.status} />
              <span style={{ fontSize: 13, color: "rgba(255,255,255,0.75)", display: "flex", alignItems: "center", gap: 5 }}>
                View details <ArrowRight size={14} />
              </span>
            </div>
          </div>
        </Link>
      ) : (
        /* No active request → Find a nurse CTA */
        <div style={{
          backgroundColor: "var(--surface)", border: "2px dashed var(--border)",
          borderRadius: 16, padding: "32px 28px",
          display: "flex", flexDirection: "column", alignItems: "center",
          textAlign: "center", gap: 14,
        }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            backgroundColor: "var(--primary-muted)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Search size={24} color="var(--primary)" />
          </div>
          <div>
            <p style={{ fontSize: 16, fontWeight: 700 }}>No active care request</p>
            <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>
              Browse verified nurses and post your first request.
            </p>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Link href="/marketplace" style={{
              display: "inline-flex", alignItems: "center", gap: 7,
              padding: "10px 20px", borderRadius: 10,
              backgroundColor: "var(--primary)", color: "white",
              fontSize: 13, fontWeight: 600, textDecoration: "none",
            }}>
              <Search size={14} /> Browse nurses
            </Link>
            <Link href="/customer/requests/new" style={{
              display: "inline-flex", alignItems: "center", gap: 7,
              padding: "10px 20px", borderRadius: 10,
              backgroundColor: "var(--bg)", border: "1px solid var(--border)",
              color: "var(--text)", fontSize: 13, fontWeight: 600, textDecoration: "none",
            }}>
              <Plus size={14} /> Post request
            </Link>
          </div>
        </div>
      )}

      {/* ── Stats row ── */}
      <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 14 }}>
        <StatCard icon={<ClipboardList size={20} />} label="Total requests" value={reqs.length} color="var(--primary)" />
        <StatCard icon={<Clock size={20} />} label="Active" value={active.length} color="#2563EB" />
        <StatCard icon={<CheckCircle2 size={20} />} label="Completed" value={completed.length} color="var(--success)" />
        <StatCard icon={<MessageCircle size={20} />} label="Unread messages" value={unreadMsgs} color={unreadMsgs > 0 ? "var(--warning)" : "var(--text-3)"} />
      </div>

      {/* ── Two-col grid ── */}
      <div className="content-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

        {/* Recent requests */}
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <p style={{ fontSize: 13, fontWeight: 700 }}>Recent requests</p>
            <Link href="/customer/requests" style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none" }}>
              View all →
            </Link>
          </div>
          {reqs.length === 0 ? (
            <EmptyState icon="📋" text="No requests yet" />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {reqs.map(r => (
                <Link key={r.id} href={`/customer/requests/${r.id}`} style={{ textDecoration: "none" }}>
                  <div style={{
                    display: "flex", alignItems: "center", justifyContent: "space-between",
                    padding: "10px 12px", borderRadius: 10,
                    backgroundColor: "var(--bg)",
                    transition: "background 0.12s",
                  }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.backgroundColor = "var(--primary-muted)"}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.backgroundColor = "var(--bg)"}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.title}</p>
                      <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>{timeAgo(r.createdAt)}</p>
                    </div>
                    <Badge status={r.status} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Messages */}
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 22px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
            <p style={{ fontSize: 13, fontWeight: 700 }}>Messages</p>
            <Link href="/customer/messages" style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none" }}>
              View all →
            </Link>
          </div>
          {convs.length === 0 ? (
            <EmptyState icon="💬" text="No conversations yet" />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {convs.map(c => (
                <Link key={c.id} href={`/customer/messages/${c.id}`} style={{ textDecoration: "none" }}>
                  <div style={{
                    display: "flex", alignItems: "center", gap: 11,
                    padding: "10px 12px", borderRadius: 10, backgroundColor: "var(--bg)",
                    transition: "background 0.12s",
                  }}
                    onMouseEnter={e => (e.currentTarget as HTMLElement).style.backgroundColor = "var(--primary-muted)"}
                    onMouseLeave={e => (e.currentTarget as HTMLElement).style.backgroundColor = "var(--bg)"}
                  >
                    <Avatar name={c.nurseProfile?.user?.name} size={34} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {c.nurseProfile?.user?.name ?? "Nurse"}
                      </p>
                      <p style={{ fontSize: 11, color: "var(--text-3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", marginTop: 2 }}>
                        {c.lastMessage ?? "Start the conversation"}
                      </p>
                    </div>
                    {(c.unreadCount ?? 0) > 0 && (
                      <span style={{
                        backgroundColor: "var(--primary)", color: "white",
                        borderRadius: 999, fontSize: 10, fontWeight: 700,
                        padding: "2px 6px", flexShrink: 0,
                      }}>
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: number; color: string }) {
  return (
    <div style={{
      backgroundColor: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 14, padding: "18px 20px",
      display: "flex", alignItems: "center", gap: 14,
    }}>
      <div style={{
        width: 42, height: 42, borderRadius: 12,
        backgroundColor: `${color}18`,
        display: "flex", alignItems: "center", justifyContent: "center",
        color, flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <p style={{ fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em", color }}>{value}</p>
        <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 2 }}>{label}</p>
      </div>
    </div>
  );
}

function EmptyState({ icon, text }: { icon: string; text: string }) {
  return (
    <div style={{ textAlign: "center", padding: "28px 0", color: "var(--text-3)" }}>
      <p style={{ fontSize: 28, marginBottom: 8 }}>{icon}</p>
      <p style={{ fontSize: 13 }}>{text}</p>
    </div>
  );
}
