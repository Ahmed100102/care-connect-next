"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { useParams } from "next/navigation";
import { conversations as convApi, Conversation, Message } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { ArrowLeft, Send, DollarSign } from "lucide-react";
import Link from "next/link";
import { formatDateTime } from "@/lib/utils";

export default function NurseConversationPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [conv, setConv] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [offerAmount, setOfferAmount] = useState("");
  const [showOffer, setShowOffer] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const c = await convApi.get(id);
      setConv(c);
    } catch {
      toast.error("Failed to load conversation");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [conv?.messages.length]);
  useEffect(() => { const t = setInterval(load, 5000); return () => clearInterval(t); }, [load]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSending(true);
    try {
      await convApi.sendMessage(id, { content: text });
      setText("");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSending(false);
    }
  };

  const sendOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseFloat(offerAmount);
    if (!n || n <= 0) { toast.error("Enter a valid amount"); return; }
    setSending(true);
    try {
      await convApi.sendMessage(id, {
        content: `I can provide this service for ${n.toLocaleString()} TND.`,
        type: "offer",
        offerAmount: n
      });
      setOfferAmount("");
      setShowOffer(false);
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSending(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!conv) return <div style={{ padding: 40, color: "var(--text-3)" }}>Conversation not found.</div>;

  const customerName = conv.request?.customer?.name ?? "Customer";

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", display: "flex", flexDirection: "column", height: "calc(100vh - 120px)" }}>
      {/* Header */}
      <div style={{
        backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12,
        padding: "12px 16px", marginBottom: 12,
        display: "flex", alignItems: "center", gap: 12, flexShrink: 0
      }}>
        <Link href="/nurse/messages" style={{ color: "var(--text-3)", display: "flex" }}>
          <ArrowLeft size={18} />
        </Link>
        <Avatar name={customerName} size={36} />
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 14, fontWeight: 600 }}>{customerName}</p>
          {conv.request?.title && (
            <p style={{ fontSize: 12, color: "var(--text-3)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              Re:{" "}
              <Link href={`/nurse/requests/${conv.requestId}`} style={{ color: "var(--primary)", textDecoration: "none" }}>
                {conv.request.title}
              </Link>
            </p>
          )}
        </div>
        <button
          onClick={() => setShowOffer(!showOffer)}
          style={{
            display: "flex", alignItems: "center", gap: 5, padding: "6px 12px",
            borderRadius: 8, border: "1px solid var(--primary)", backgroundColor: "var(--primary-muted)",
            color: "var(--primary)", fontSize: 12, fontWeight: 500, cursor: "pointer"
          }}
        >
          <DollarSign size={12} /> Offer price
        </button>
      </div>

      {/* Offer panel */}
      {showOffer && (
        <form onSubmit={sendOffer} style={{
          backgroundColor: "var(--surface)", border: "2px solid var(--primary)", borderRadius: 10,
          padding: "12px 16px", marginBottom: 10, display: "flex", gap: 8, alignItems: "flex-end", flexShrink: 0
        }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: 12, fontWeight: 600, display: "block", marginBottom: 4, color: "var(--primary)" }}>Offer amount (DZD)</label>
            <input
              type="number" min="0" value={offerAmount} onChange={e => setOfferAmount(e.target.value)}
              placeholder="e.g. 5000"
              style={{ width: "100%", padding: "8px 10px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 14, boxSizing: "border-box", outline: "none" }}
            />
          </div>
          <Button type="submit" loading={sending} size="sm" icon={<DollarSign size={13} />}>Send offer</Button>
          <Button type="button" variant="ghost" size="sm" onClick={() => setShowOffer(false)}>Cancel</Button>
        </form>
      )}

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 12, padding: "4px 4px 12px" }}>
        {conv.messages.length === 0 && (
          <div style={{ textAlign: "center", color: "var(--text-3)", fontSize: 13, padding: 40 }}>
            No messages yet. Introduce yourself or send a price offer.
          </div>
        )}
        {conv.messages.map(msg => (
          <MessageBubble key={msg.id} msg={msg} isOwn={msg.senderId === user?.id} />
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={send} style={{ display: "flex", gap: 8, padding: "12px 0 0", flexShrink: 0, alignItems: "flex-end" }}>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(e as unknown as React.FormEvent); } }}
          rows={2}
          placeholder="Type a message… (Enter to send)"
          style={{ flex: 1, padding: "10px 14px", borderRadius: 10, border: "1px solid var(--border)", fontSize: 14, resize: "none", fontFamily: "inherit", outline: "none", lineHeight: 1.5 }}
        />
        <Button type="submit" loading={sending} icon={<Send size={14} />} style={{ height: 44 }}>Send</Button>
      </form>
    </div>
  );
}

function MessageBubble({ msg, isOwn }: { msg: Message; isOwn: boolean }) {
  const isOffer = msg.type === "offer";
  const isSystem = msg.type === "system";

  if (isSystem) {
    return (
      <div style={{ textAlign: "center" }}>
        <span style={{ fontSize: 12, color: "var(--text-3)", backgroundColor: "var(--bg)", padding: "4px 12px", borderRadius: 99 }}>
          {msg.content}
        </span>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: isOwn ? "flex-end" : "flex-start" }}>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 8, flexDirection: isOwn ? "row-reverse" : "row" }}>
        {!isOwn && <Avatar name={msg.sender?.name} size={28} />}
        <div style={{
          maxWidth: "70%",
          backgroundColor: isOffer ? "var(--primary-muted)" : isOwn ? "var(--primary)" : "var(--surface)",
          border: isOffer ? "2px solid var(--primary)" : isOwn ? "none" : "1px solid var(--border)",
          color: isOwn && !isOffer ? "#fff" : "var(--text)",
          borderRadius: isOwn ? "12px 12px 4px 12px" : "12px 12px 12px 4px",
          padding: "10px 14px",
        }}>
          {isOffer && (
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 6 }}>
              <DollarSign size={14} color="var(--primary)" />
              <span style={{ fontSize: 11, fontWeight: 700, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Price offer</span>
            </div>
          )}
          {isOffer ? (
            <p style={{ fontSize: 18, fontWeight: 700, color: "var(--primary)" }}>
              {msg.offerAmount?.toLocaleString()} TND
            </p>
          ) : (
            <p style={{ fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{msg.content}</p>
          )}
          {msg.content && isOffer && (
            <p style={{ fontSize: 13, color: "var(--text-2)", marginTop: 6, lineHeight: 1.5 }}>{msg.content}</p>
          )}
        </div>
      </div>
      <span style={{ fontSize: 11, color: "var(--text-3)", marginTop: 3, paddingLeft: isOwn ? 0 : 36 }}>
        {formatDateTime(msg.createdAt)}
      </span>
    </div>
  );
}
