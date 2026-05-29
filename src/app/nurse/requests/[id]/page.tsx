"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  requests as reqApi, conversations as convApi,
  reviews as reviewApi, ServiceRequest, Conversation, Review
} from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { ArrowLeft, MessageCircle, Star, MapPin, Calendar, User, CheckCircle, XCircle, Play, DollarSign } from "lucide-react";
import Link from "next/link";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function NurseRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [req, setReq] = useState<ServiceRequest | null>(null);
  const [conv, setConv] = useState<Conversation | null>(null);
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [showOffer, setShowOffer] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await reqApi.get(id);
      setReq(r);
      if (r.conversationId) {
        const c = await convApi.get(r.conversationId);
        setConv(c);
      }
      const rv = await reviewApi.myReviews();
      setMyReviews(rv);
    } catch {
      toast.error("Failed to load request");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  const action = async (status: string) => {
    if (!confirm(`Mark as "${status}"?`)) return;
    setActing(true);
    try {
      await reqApi.updateStatus(id, status);
      toast.success("Status updated");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setActing(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!req) return <div style={{ padding: 40, color: "var(--text-3)" }}>Request not found.</div>;

  const canAccept = req.status === "pending";
  const canDecline = req.status === "pending";
  const canStart = req.status === "accepted";
  const canComplete = req.status === "in_progress";
  const canReview = ["completed", "cancelled"].includes(req.status) && req.customer;
  const alreadyReviewed = myReviews.some(r => r.requestId === id);

  // Show address only if accepted or beyond
  const showAddress = ["accepted", "in_progress", "completed"].includes(req.status);

  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <Link href="/nurse/requests" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-3)", textDecoration: "none", marginBottom: 16 }}>
        <ArrowLeft size={14} /> Back to requests
      </Link>

      {/* Header card */}
      <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 24px", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>{req.title}</h2>
            <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 4 }}>Created {formatDateTime(req.createdAt)}</p>
          </div>
          <Badge status={req.status} />
        </div>

        {req.description && (
          <p style={{ fontSize: 14, color: "var(--text-2)", marginTop: 12, lineHeight: 1.6 }}>{req.description}</p>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 14 }}>
          {req.category && <Meta icon="💊" label={req.category.name} />}
          {showAddress && req.address && (
            <Meta icon={<MapPin size={13} />} label={`${req.address.street}, ${req.address.city}`} />
          )}
          {!showAddress && req.address && (
            <Meta icon={<MapPin size={13} />} label={`${req.address.city} (address visible after acceptance)`} color="var(--text-3)" />
          )}
          {req.desiredDate && <Meta icon={<Calendar size={13} />} label={formatDate(req.desiredDate)} />}
          {req.agreedPrice && <Meta icon={<DollarSign size={13} />} label={`${req.agreedPrice.toLocaleString()} TND agreed`} color="var(--success)" />}
        </div>

        {req.patientNotes && (
          <div style={{ marginTop: 14, padding: "10px 14px", backgroundColor: "var(--bg)", borderRadius: 8, borderLeft: "3px solid var(--warning)" }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: "var(--warning)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Patient notes</p>
            <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.5 }}>{req.patientNotes}</p>
          </div>
        )}

        {/* Action buttons */}
        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
          {req.conversationId && (
            <Link href={`/nurse/messages/${req.conversationId}`}>
              <Button variant="secondary" icon={<MessageCircle size={14} />} size="sm">Chat</Button>
            </Link>
          )}
          {showOffer ? null : req.conversationId && req.status === "pending" && (
            <Button variant="outline" icon={<DollarSign size={14} />} size="sm" onClick={() => setShowOffer(true)}>
              Send price offer
            </Button>
          )}
          {canAccept && (
            <Button variant="primary" icon={<CheckCircle size={14} />} size="sm" loading={acting} onClick={() => action("accepted")}>
              Accept
            </Button>
          )}
          {canDecline && (
            <Button variant="danger" icon={<XCircle size={14} />} size="sm" loading={acting} onClick={() => action("declined")}>
              Decline
            </Button>
          )}
          {canStart && (
            <Button variant="primary" icon={<Play size={14} />} size="sm" loading={acting} onClick={() => action("in_progress")}>
              Start service
            </Button>
          )}
          {canComplete && (
            <Button variant="primary" icon={<CheckCircle size={14} />} size="sm" loading={acting} onClick={() => action("completed")}>
              Mark completed
            </Button>
          )}
          {canReview && !alreadyReviewed && (
            <Button variant="outline" icon={<Star size={14} />} size="sm" onClick={() => setShowReview(true)}>
              Leave review
            </Button>
          )}
        </div>
      </div>

      {/* Offer panel */}
      {showOffer && req.conversationId && (
        <OfferPanel convId={req.conversationId} onClose={() => setShowOffer(false)} onSent={() => { setShowOffer(false); toast.success("Offer sent"); }} />
      )}

      {/* Customer info */}
      {req.customer && (
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 20px", marginBottom: 16 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
            Patient / Customer
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Avatar name={req.customer.name} size={40} />
            <div>
              <p style={{ fontSize: 14, fontWeight: 600 }}>{req.customer.name}</p>
              {req.customer.phone && <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>{req.customer.phone}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Recent chat */}
      {conv && conv.messages.length > 0 && (
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>Recent messages</p>
            <Link href={`/nurse/messages/${conv.id}`} style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none" }}>View all</Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {conv.messages.slice(-3).map(m => (
              <div key={m.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Avatar name={m.sender?.name} size={28} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{m.sender?.name}</span>
                    <span style={{ fontSize: 11, color: "var(--text-3)" }}>{formatDateTime(m.createdAt)}</span>
                  </div>
                  {m.type === "offer" ? (
                    <div style={{ marginTop: 4, padding: "8px 12px", backgroundColor: "var(--primary-muted)", borderRadius: 8, fontSize: 13, color: "var(--primary)", fontWeight: 600 }}>
                      Price offer: {m.offerAmount?.toLocaleString()} TND
                    </div>
                  ) : (
                    <p style={{ fontSize: 13, color: "var(--text-2)", marginTop: 2 }}>{m.content}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {showReview && req.customer && (
        <ReviewModal
          requestId={id}
          revieweeId={req.customer.id}
          onClose={() => setShowReview(false)}
          onDone={() => { setShowReview(false); load(); }}
        />
      )}
    </div>
  );
}

function Meta({ icon, label, color }: { icon: React.ReactNode; label: string; color?: string }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: color ?? "var(--text-3)" }}>
      {icon} {label}
    </span>
  );
}

function OfferPanel({ convId, onClose, onSent }: { convId: string; onClose: () => void; onSent: () => void }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = parseFloat(amount);
    if (!n || n <= 0) { toast.error("Enter a valid amount"); return; }
    setLoading(true);
    try {
      await convApi.sendMessage(convId, { content: note || `I can provide this service for ${n.toLocaleString()} TND.`, type: "offer", offerAmount: n });
      onSent();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: "var(--surface)", border: "2px solid var(--primary)", borderRadius: 12, padding: "16px 20px", marginBottom: 16 }}>
      <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Send Price Offer</p>
      <form onSubmit={send} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        <div>
          <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 5 }}>Amount (DZD)</label>
          <input
            type="number" min="0" value={amount} onChange={e => setAmount(e.target.value)}
            placeholder="e.g. 5000"
            style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: "1px solid var(--border)", fontSize: 14, boxSizing: "border-box", outline: "none" }}
          />
        </div>
        <div>
          <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 5 }}>Note (optional)</label>
          <input
            type="text" value={note} onChange={e => setNote(e.target.value)}
            placeholder="e.g. Includes supplies, 2 visits per day"
            style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: "1px solid var(--border)", fontSize: 14, boxSizing: "border-box", outline: "none" }}
          />
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading} icon={<DollarSign size={14} />}>Send offer</Button>
        </div>
      </form>
    </div>
  );
}

function ReviewModal({ requestId, revieweeId, onClose, onDone }: { requestId: string; revieweeId: string; onClose: () => void; onDone: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await reviewApi.create({ requestId, revieweeId, rating, comment: comment || undefined });
      toast.success("Review submitted");
      onDone();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div style={{ backgroundColor: "var(--surface)", borderRadius: 16, padding: 28, width: 400, maxWidth: "90vw" }}>
        <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Leave a review</h3>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 20 }}>Rate your experience with this customer.</p>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Rating</p>
            <div style={{ display: "flex", gap: 6 }}>
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" onClick={() => setRating(n)} style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                  <Star size={24} fill={n <= rating ? "#F59E0B" : "none"} color={n <= rating ? "#F59E0B" : "var(--border)"} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>Comment (optional)</label>
            <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3} placeholder="Share your experience…"
              style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: "1px solid var(--border)", fontSize: 13, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box", outline: "none" }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Submit</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
