"use client";

import React, { useEffect, useState } from "react";
import { conversations as convApi, ConversationListItem } from "@/lib/api";
import { Avatar } from "@/components/ui/Avatar";
import { PageLoader } from "@/components/ui/Spinner";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { timeAgo } from "@/lib/utils";

export default function CustomerMessagesPage() {
  const [convs, setConvs] = useState<ConversationListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    convApi.list().then(setConvs).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div style={{ width: "100%" }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>Messages</h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>{convs.length} conversation{convs.length !== 1 ? "s" : ""}</p>
      </div>

      {convs.length === 0 ? (
        <div style={{
          textAlign: "center", padding: "60px 20px",
          backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)"
        }}>
          <MessageCircle size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No conversations yet</p>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>Conversations start when a nurse responds to your request.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {convs.map((c) => {
            const name = c.nurseProfile?.user?.name ?? "Nurse";
            const hasUnread = (c.unreadCount ?? 0) > 0;
            return (
              <Link key={c.id} href={`/customer/messages/${c.id}`} style={{ textDecoration: "none" }}>
                <div style={{
                  backgroundColor: "var(--surface)", border: "1px solid",
                  borderColor: hasUnread ? "var(--primary)" : "var(--border)",
                  borderRadius: 12, padding: "14px 16px",
                  display: "flex", alignItems: "center", gap: 12,
                  transition: "border-color 0.12s, box-shadow 0.12s",
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = "0 2px 12px rgba(14,124,110,0.07)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = "none"; }}
                >
                  <div style={{ position: "relative" }}>
                    <Avatar name={name} size={42} />
                    {hasUnread && (
                      <span style={{
                        position: "absolute", top: -2, right: -2,
                        width: 10, height: 10, borderRadius: "50%",
                        backgroundColor: "var(--primary)", border: "2px solid var(--surface)"
                      }} />
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <p style={{ fontSize: 14, fontWeight: hasUnread ? 700 : 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {name}
                      </p>
                      <span style={{ fontSize: 11, color: "var(--text-3)", flexShrink: 0 }}>
                        {c.lastMessageAt ? timeAgo(c.lastMessageAt) : ""}
                      </span>
                    </div>
                    <p style={{
                      fontSize: 13, color: hasUnread ? "var(--text-2)" : "var(--text-3)",
                      fontWeight: hasUnread ? 500 : 400,
                      overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginTop: 2
                    }}>
                      {c.lastMessage ?? c.request?.title ?? "No messages yet"}
                    </p>
                    {c.request?.title && (
                      <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        Re: {c.request.title}
                      </p>
                    )}
                  </div>
                  {hasUnread && (
                    <span style={{
                      fontSize: 11, fontWeight: 600, backgroundColor: "var(--primary)", color: "#fff",
                      borderRadius: 99, padding: "2px 7px", flexShrink: 0
                    }}>
                      {c.unreadCount}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
