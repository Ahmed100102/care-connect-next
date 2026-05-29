"use client";

import React, { useEffect, useState } from "react";
import { notifications as notifApi, Notification } from "@/lib/api";
import { PageLoader } from "@/components/ui/Spinner";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";
import { Bell, CheckCheck } from "lucide-react";
import { timeAgo } from "@/lib/utils";
import Link from "next/link";

export default function CustomerNotificationsPage() {
  const [items, setItems] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [marking, setMarking] = useState(false);

  const load = () => notifApi.list().then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const markAll = async () => {
    setMarking(true);
    try {
      await notifApi.markAllRead();
      toast.success("All marked as read");
      load();
    } catch {
      toast.error("Failed");
    } finally {
      setMarking(false);
    }
  };

  if (loading) return <PageLoader />;
  const unread = items.filter(n => !n.isRead).length;

  return (
    <div style={{ maxWidth: 580, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>Notifications</h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>
            {unread > 0 ? `${unread} unread` : "All caught up"}
          </p>
        </div>
        {unread > 0 && (
          <Button variant="outline" size="sm" icon={<CheckCheck size={14} />} loading={marking} onClick={markAll}>
            Mark all read
          </Button>
        )}
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <Bell size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No notifications yet</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {items.map(n => (
            <div key={n.id} style={{
              backgroundColor: "var(--surface)", border: "1px solid",
              borderColor: n.isRead ? "var(--border)" : "var(--primary)",
              borderRadius: 11, padding: "14px 16px",
              display: "flex", gap: 12, alignItems: "flex-start",
            }}>
              <div style={{
                width: 36, height: 36, borderRadius: 9, flexShrink: 0,
                backgroundColor: n.isRead ? "var(--bg)" : "var(--primary-muted)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <Bell size={15} color={n.isRead ? "var(--text-3)" : "var(--primary)"} />
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: n.isRead ? 500 : 700, color: "var(--text)" }}>{n.title}</p>
                <p style={{ fontSize: 13, color: "var(--text-2)", marginTop: 2, lineHeight: 1.5 }}>{n.body}</p>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6 }}>
                  <span style={{ fontSize: 11, color: "var(--text-3)" }}>{timeAgo(n.createdAt)}</span>
                  {n.link && (
                    <Link href={n.link} style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none", fontWeight: 500 }}>
                      View
                    </Link>
                  )}
                </div>
              </div>
              {!n.isRead && (
                <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: "var(--primary)", flexShrink: 0, marginTop: 4 }} />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
