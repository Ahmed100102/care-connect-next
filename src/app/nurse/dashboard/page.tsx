"use client";

import React, { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  nurses as nurseApi,
  requests as reqApi,
  conversations as convApi,
  ServiceRequest,
  ConversationListItem,
  NurseProfile,
} from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { PageLoader } from "@/components/ui/Spinner";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowRight,
  ClipboardList,
  MessageCircle,
  Star,
  AlertCircle,
  CheckCircle2,
  XCircle,
  Wifi,
  WifiOff,
  Clock,
} from "lucide-react";
import { timeAgo, formatDate } from "@/lib/utils";

// ── Availability cycle: available → busy → offline → available
const AVAIL_CYCLE: Array<"available" | "busy" | "offline"> = ["available", "busy", "offline"];

const AVAIL_META: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  available: { label: "Available", color: "#16A34A", bg: "#DCFCE7", icon: <Wifi size={14} /> },
  busy:      { label: "Busy",      color: "#D97706", bg: "#FEF3C7", icon: <Clock size={14} /> },
  offline:   { label: "Offline",   color: "#6B7280", bg: "#F3F4F6", icon: <WifiOff size={14} /> },
};

export default function NurseDashboard() {
  const { user } = useAuth();
  const [reqs, setReqs]       = useState<ServiceRequest[]>([]);
  const [convs, setConvs]     = useState<ConversationListItem[]>([]);
  const [profile, setProfile] = useState<NurseProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [togglingAvail, setTogglingAvail] = useState(false);

  useEffect(() => {
    Promise.all([
      reqApi.list({ page: 1, page_size: 20 }),
      convApi.list(),
      nurseApi.myProfile(),
    ]).then(([r, c, p]) => {
      setReqs(r.data);
      setConvs(c as ConversationListItem[]);
      setProfile(p);
    }).finally(() => setLoading(false));
  }, []);

  const toggleAvailability = async () => {
    if (!profile || togglingAvail) return;
    const idx  = AVAIL_CYCLE.indexOf(profile.availStatus);
    const next = AVAIL_CYCLE[(idx + 1) % AVAIL_CYCLE.length];
    setTogglingAvail(true);
    try {
      const updated = await nurseApi.updateAvailability(next);
      setProfile(updated);
      toast.success(`Status set to ${AVAIL_META[next].label}`);
    } catch {
      toast.error("Failed to update availability");
    } finally {
      setTogglingAvail(false);
    }
  };

  const hour     = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  const pendingReqs   = reqs.filter(r => r.status === "pending");
  const activeReqs    = reqs.filter(r => r.status === "accepted" || r.status === "in_progress");
  const completedReqs = reqs.filter(r => r.status === "completed");
  const unread        = (convs as ConversationListItem[]).reduce((s, c) => s + (c.unreadCount ?? 0), 0);

  const acceptRequest = async (id: string) => {
    try {
      await reqApi.updateStatus(id, "accepted");
      setReqs(prev => prev.map(r => r.id === id ? { ...r, status: "accepted" as const } : r));
      toast.success("Request accepted");
    } catch {
      toast.error("Failed to accept request");
    }
  };

  const declineRequest = async (id: string) => {
    try {
      await reqApi.updateStatus(id, "declined");
      setReqs(prev => prev.map(r => r.id === id ? { ...r, status: "declined" as const } : r));
      toast.success("Request declined");
    } catch {
      toast.error("Failed to decline request");
    }
  };

  if (loading) return <PageLoader />;

  const avail     = profile?.availStatus ?? "offline";
  const availMeta = AVAIL_META[avail] ?? AVAIL_META.offline;

  return (
    <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Verification warning ── */}
      {profile?.verifyStatus === "pending" && (
        <div style={{
          padding: "12px 16px", borderRadius: 10,
          backgroundColor: "#FFFBEB", border: "1px solid #F59E0B",
          display: "flex", alignItems: "center", gap: 10, fontSize: 13,
        }}>
          <AlertCircle size={16} color="#D97706" />
          <p style={{ color: "#92400E", margin: 0 }}>
            Your profile is <strong>pending verification</strong>. Customers can still see you but your badge won&apos;t show verified.{" "}
            <Link href="/nurse/verification" style={{ color: "#D97706", fontWeight: 600 }}>
              Manage verification →
            </Link>
          </p>
        </div>
      )}
      {profile?.verifyStatus === "rejected" && (
        <div style={{
          padding: "12px 16px", borderRadius: 10,
          backgroundColor: "#FEF2F2", border: "1px solid #F87171",
          display: "flex", alignItems: "center", gap: 10, fontSize: 13,
        }}>
          <AlertCircle size={16} color="#DC2626" />
          <p style={{ color: "#7F1D1D", margin: 0 }}>
            Your verification was <strong>rejected</strong>. Please review your documents and resubmit.{" "}
            <Link href="/nurse/verification" style={{ color: "#DC2626", fontWeight: 600 }}>
              Resubmit →
            </Link>
          </p>
        </div>
      )}

      {/* ── Header row: greeting + availability toggle ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <Avatar name={user?.name} size={48} />
          <div>
            <h2 style={{ fontSize: 21, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>
              {greeting}, {user?.name?.split(" ")[0]}
            </h2>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 5 }}>
              {profile?.avgRating ? (
                <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <Star size={12} fill="#F59E0B" color="#F59E0B" />
                  <span style={{ fontSize: 13, fontWeight: 700 }}>{profile.avgRating.toFixed(1)}</span>
                  <span style={{ fontSize: 12, color: "var(--text-3)" }}>({profile.reviewCount} reviews)</span>
                </div>
              ) : (
                <span style={{ fontSize: 12, color: "var(--text-3)" }}>No reviews yet</span>
              )}
            </div>
          </div>
        </div>

        {/* Availability toggle */}
        <button
          onClick={toggleAvailability}
          disabled={togglingAvail}
          style={{
            display: "flex", alignItems: "center", gap: 8,
            padding: "9px 16px", borderRadius: 24,
            backgroundColor: availMeta.bg,
            border: `1.5px solid ${availMeta.color}`,
            color: availMeta.color, fontWeight: 600, fontSize: 13,
            cursor: togglingAvail ? "wait" : "pointer",
            opacity: togglingAvail ? 0.7 : 1,
            transition: "all 0.15s",
          }}
        >
          {availMeta.icon}
          {togglingAvail ? "Updating…" : availMeta.label}
          <span style={{ fontSize: 11, opacity: 0.75, fontWeight: 400 }}>· click to change</span>
        </button>
      </div>

      {/* ── Stats row ── */}
      <div className="stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {[
          { label: "Pending",   value: pendingReqs.length,   color: "#D97706", bg: "#FEF3C7" },
          { label: "Active",    value: activeReqs.length,    color: "#2563EB", bg: "#EFF6FF" },
          { label: "Completed", value: completedReqs.length, color: "#16A34A", bg: "#DCFCE7" },
          { label: "Unread",    value: unread,               color: "#7C3AED", bg: "#F5F3FF" },
        ].map(s => (
          <div key={s.label} style={{
            backgroundColor: "var(--surface)", borderRadius: 12,
            padding: "14px 18px", border: "1px solid var(--border)",
          }}>
            <p style={{ fontSize: 11, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.06em", margin: 0 }}>{s.label}</p>
            <p style={{ fontSize: 30, fontWeight: 700, color: s.color, margin: "4px 0 0", letterSpacing: "-0.03em" }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* ── Pending requests action panel ── */}
      {pendingReqs.length > 0 && (
        <section>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12 }}>
            <ClipboardList size={16} color="#D97706" />
            <h3 style={{ fontSize: 14, fontWeight: 700, color: "#92400E", margin: 0 }}>
              {pendingReqs.length} request{pendingReqs.length > 1 ? "s" : ""} awaiting your response
            </h3>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {pendingReqs.slice(0, 5).map(req => (
              <div key={req.id} style={{
                backgroundColor: "#FFFBEB", border: "1px solid #F59E0B",
                borderRadius: 12, padding: "14px 16px",
                display: "flex", alignItems: "center", gap: 12,
              }}>
                <Avatar name={req.customer?.name} size={36} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 13, fontWeight: 600, margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {req.title}
                  </p>
                  <p style={{ fontSize: 12, color: "#92400E", margin: "2px 0 0" }}>
                    From {req.customer?.name ?? "Customer"} · {formatDate(req.createdAt)}
                  </p>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button
                    onClick={() => acceptRequest(req.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 5,
                      padding: "7px 14px", borderRadius: 8,
                      backgroundColor: "#16A34A", color: "#fff",
                      border: "none", fontSize: 13, fontWeight: 600, cursor: "pointer",
                    }}
                  >
                    <CheckCircle2 size={14} /> Accept
                  </button>
                  <button
                    onClick={() => declineRequest(req.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: 5,
                      padding: "7px 14px", borderRadius: 8,
                      backgroundColor: "var(--surface)", color: "#DC2626",
                      border: "1.5px solid #FCA5A5", fontSize: 13, fontWeight: 600, cursor: "pointer",
                    }}
                  >
                    <XCircle size={14} /> Decline
                  </button>
                  <Link href={`/nurse/requests/${req.id}`} style={{
                    display: "flex", alignItems: "center", gap: 4,
                    padding: "7px 12px", borderRadius: 8,
                    backgroundColor: "var(--surface)", color: "var(--text-2)",
                    border: "1px solid var(--border)", fontSize: 12, textDecoration: "none",
                  }}>
                    Details <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ))}
            {pendingReqs.length > 5 && (
              <Link href="/nurse/requests" style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 3 }}>
                View {pendingReqs.length - 5} more pending requests <ArrowRight size={12} />
              </Link>
            )}
          </div>
        </section>
      )}

      {/* ── Active requests + Messages columns ── */}
      <div className="content-grid-2" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, alignItems: "start" }}>

        {/* Active / recent requests */}
        <section>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <ClipboardList size={15} color="var(--text-3)" />
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Active Requests</h3>
            </div>
            <Link href="/nurse/requests" style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none", display: "flex", alignItems: "center", gap: 3 }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {activeReqs.length === 0 ? (
              <EmptyCard
                icon={<ClipboardList size={20} color="var(--text-3)" />}
                text="No active requests"
                sub="Accepted requests appear here"
              />
            ) : activeReqs.slice(0, 5).map(req => (
              <Link key={req.id} href={`/nurse/requests/${req.id}`} style={{ textDecoration: "none" }}>
                <div style={{
                  backgroundColor: "var(--surface)", border: "1px solid var(--border)",
                  borderRadius: 10, padding: "12px 14px",
                  display: "flex", alignItems: "flex-start", gap: 12,
                  transition: "border-color 0.12s",
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--primary)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", margin: 0 }}>
                      {req.title}
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 2 }}>
                      {req.customer?.name ?? "Customer"} · {formatDate(req.createdAt)}
                    </p>
                  </div>
                  <Badge status={req.status} size="sm" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Messages */}
        <section>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <MessageCircle size={15} color="var(--text-3)" />
              <h3 style={{ fontSize: 14, fontWeight: 600, margin: 0 }}>Messages</h3>
            </div>
            <Link href="/nurse/messages" style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none", display: "flex", alignItems: "center", gap: 3 }}>
              View all <ArrowRight size={12} />
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {convs.length === 0 ? (
              <EmptyCard
                icon={<MessageCircle size={20} color="var(--text-3)" />}
                text="No conversations"
                sub="Customers will message you here"
              />
            ) : convs.slice(0, 5).map(c => {
              const name = c.request?.customer?.name ?? "Customer";
              return (
                <Link key={c.id} href={`/nurse/messages/${c.id}`} style={{ textDecoration: "none" }}>
                  <div style={{
                    backgroundColor: "var(--surface)", border: "1px solid var(--border)",
                    borderRadius: 10, padding: "11px 14px",
                    display: "flex", alignItems: "center", gap: 10,
                    transition: "border-color 0.12s",
                  }}
                    onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--primary)"; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = "var(--border)"; }}
                  >
                    <Avatar name={name} size={32} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>{name}</p>
                      <p style={{ fontSize: 12, color: "var(--text-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", margin: "1px 0 0" }}>
                        {c.lastMessage ?? c.request?.title ?? "No messages yet"}
                      </p>
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 4 }}>
                      <span style={{ fontSize: 11, color: "var(--text-3)" }}>
                        {c.lastMessageAt ? timeAgo(c.lastMessageAt) : ""}
                      </span>
                      {(c.unreadCount ?? 0) > 0 && (
                        <span style={{
                          fontSize: 10, fontWeight: 600,
                          backgroundColor: "var(--primary)", color: "#fff",
                          borderRadius: 99, padding: "1px 6px",
                        }}>
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

function EmptyCard({ icon, text, sub }: { icon: React.ReactNode; text: string; sub: string }) {
  return (
    <div style={{
      backgroundColor: "var(--surface)", border: "1px dashed var(--border)", borderRadius: 10,
      padding: "24px 16px", display: "flex", flexDirection: "column", alignItems: "center", gap: 6,
    }}>
      {icon}
      <p style={{ fontSize: 13, fontWeight: 500, color: "var(--text-2)", margin: 0 }}>{text}</p>
      <p style={{ fontSize: 12, color: "var(--text-3)", margin: 0 }}>{sub}</p>
    </div>
  );
}
