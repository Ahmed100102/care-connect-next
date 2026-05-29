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
import { ArrowLeft, MessageCircle, Star, MapPin, Calendar, User, Stethoscope } from "lucide-react";
import Link from "next/link";
import { formatDate, formatDateTime } from "@/lib/utils";

export default function CustomerRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [req, setReq] = useState<ServiceRequest | null>(null);
  const [conv, setConv] = useState<Conversation | null>(null);
  const [myReviews, setMyReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [showReview, setShowReview] = useState(false);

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

  const cancel = async () => {
    if (!confirm("Cancel this request?")) return;
    setCancelling(true);
    try {
      await reqApi.updateStatus(id, "cancelled");
      toast.success("Request cancelled");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!req) return <div style={{ padding: 40, color: "var(--text-3)" }}>Request not found.</div>;

  const canCancel = ["pending", "accepted"].includes(req.status);
  const canReview = ["completed", "cancelled"].includes(req.status) && req.nurseProfileId;
  const alreadyReviewed = myReviews.some(r => r.requestId === id);

  return (
    <div style={{ maxWidth: 720, margin: "0 auto" }}>
      <Link href="/customer/requests" style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-3)", textDecoration: "none", marginBottom: 16 }}>
        <ArrowLeft size={14} /> Back to requests
      </Link>

      {/* Header card */}
      <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 24px", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>{req.title}</h2>
            <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 4 }}>
              Created {formatDateTime(req.createdAt)}
            </p>
          </div>
          <Badge status={req.status} />
        </div>

        {req.description && (
          <p style={{ fontSize: 14, color: "var(--text-2)", marginTop: 12, lineHeight: 1.6 }}>{req.description}</p>
        )}

        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 16 }}>
          {req.category && (
            <Meta icon={<Stethoscope size={13} />} label={`${req.category.icon ?? ""} ${req.category.name}`} />
          )}
          {req.address && (
            <Meta icon={<MapPin size={13} />} label={`${req.address.street}, ${req.address.city}`} />
          )}
          {req.desiredDate && (
            <Meta icon={<Calendar size={13} />} label={formatDate(req.desiredDate)} />
          )}
          {req.agreedPrice && (
            <Meta icon={<span style={{ fontSize: 12, fontWeight: 700 }}>DZD</span>} label={`${req.agreedPrice.toLocaleString()} agreed`} color="var(--success)" />
          )}
        </div>

        {req.patientNotes && (
          <div style={{ marginTop: 14, padding: "10px 14px", backgroundColor: "var(--bg)", borderRadius: 8, borderLeft: "3px solid var(--warning)" }}>
            <p style={{ fontSize: 11, fontWeight: 600, color: "var(--warning)", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 4 }}>Patient notes</p>
            <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.5 }}>{req.patientNotes}</p>
          </div>
        )}

        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap" }}>
          {req.conversationId && (
            <Link href={`/customer/messages/${req.conversationId}`}>
              <Button variant="secondary" icon={<MessageCircle size={14} />} size="sm">
                Open chat
              </Button>
            </Link>
          )}
          {canReview && !alreadyReviewed && (
            <Button variant="outline" icon={<Star size={14} />} size="sm" onClick={() => setShowReview(true)}>
              Leave review
            </Button>
          )}
          {canCancel && (
            <Button variant="danger" size="sm" loading={cancelling} onClick={cancel}>
              Cancel request
            </Button>
          )}
        </div>
      </div>

      {/* Assigned nurse */}
      {req.nurseProfile && (
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 20px", marginBottom: 16 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: 12 }}>
            Assigned nurse
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Avatar name={req.nurseProfile.user?.name} size={44} />
            <div>
              <p style={{ fontSize: 14, fontWeight: 600 }}>{req.nurseProfile.user?.name ?? "Nurse"}</p>
              <div style={{ display: "flex", gap: 12, marginTop: 3 }}>
                {req.nurseProfile.avgRating && (
                  <span style={{ fontSize: 12, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 3 }}>
                    <Star size={11} fill="currentColor" color="#F59E0B" />
                    {req.nurseProfile.avgRating.toFixed(1)} ({req.nurseProfile.reviewCount})
                  </span>
                )}
                {req.nurseProfile.serviceCity && (
                  <span style={{ fontSize: 12, color: "var(--text-3)" }}>{req.nurseProfile.serviceCity}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat preview */}
      {conv && conv.messages.length > 0 && (
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 20px", marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Recent messages
            </p>
            <Link href={`/customer/messages/${conv.id}`} style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none" }}>
              View all
            </Link>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {conv.messages.slice(-3).map(m => (
              <div key={m.id} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <Avatar name={m.sender?.name} size={28} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "baseline" }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{m.sender?.name ?? "Unknown"}</span>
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

      {showReview && req.nurseProfile && (
        <ReviewModal
          requestId={id}
          revieweeId={req.nurseProfile.userId}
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

function ReviewModal({ requestId, revieweeId, onClose, onDone }: {
  requestId: string; revieweeId: string; onClose: () => void; onDone: () => void;
}) {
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
        <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 20 }}>How was your experience with this nurse?</p>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <p style={{ fontSize: 13, fontWeight: 500, marginBottom: 8 }}>Rating</p>
            <div style={{ display: "flex", gap: 6 }}>
              {[1, 2, 3, 4, 5].map(n => (
                <button key={n} type="button" onClick={() => setRating(n)}
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 2 }}>
                  <Star size={24} fill={n <= rating ? "#F59E0B" : "none"} color={n <= rating ? "#F59E0B" : "var(--border)"} />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>Comment (optional)</label>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              rows={3}
              placeholder="Share your experience…"
              style={{ width: "100%", padding: "9px 12px", borderRadius: 9, border: "1px solid var(--border)", fontSize: 13, resize: "vertical", fontFamily: "inherit", boxSizing: "border-box", outline: "none" }}
            />
          </div>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Submit review</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
