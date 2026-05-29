"use client";

import React, { useEffect, useState } from "react";
import { reviews as reviewApi, Review } from "@/lib/api";
import { PageLoader } from "@/components/ui/Spinner";
import { Avatar } from "@/components/ui/Avatar";
import { Star, MessageSquare } from "lucide-react";
import { formatDate } from "@/lib/utils";
import Link from "next/link";

function Stars({ n }: { n: number }) {
  return (
    <span style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={13} fill={i <= n ? "#F59E0B" : "none"} color={i <= n ? "#F59E0B" : "var(--border)"} />
      ))}
    </span>
  );
}

export default function CustomerReviewsPage() {
  const [items, setItems] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reviewApi.myReviews().then(setItems).finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div style={{ maxWidth: 620, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>My Reviews</h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>Reviews you've written for nurses</p>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <MessageSquare size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No reviews yet</p>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>
            Reviews can be left after a completed or cancelled request.
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {items.map(r => (
            <div key={r.id} style={{
              backgroundColor: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 12, padding: "16px 18px"
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <Avatar name={r.reviewee?.name} size={36} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14, fontWeight: 600 }}>{r.reviewee?.name ?? "Nurse"}</p>
                  <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 1 }}>{formatDate(r.createdAt)}</p>
                </div>
                <Stars n={r.rating} />
              </div>

              {r.comment && (
                <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.6, fontStyle: "italic" }}>
                  &ldquo;{r.comment}&rdquo;
                </p>
              )}

              {(r.qualityRating || r.commRating || r.punctRating) && (
                <div style={{ display: "flex", gap: 16, marginTop: 10 }}>
                  {r.qualityRating && <SubRating label="Quality" n={r.qualityRating} />}
                  {r.commRating && <SubRating label="Communication" n={r.commRating} />}
                  {r.punctRating && <SubRating label="Punctuality" n={r.punctRating} />}
                </div>
              )}

              <div style={{ marginTop: 10 }}>
                <Link href={`/customer/requests/${r.requestId}`} style={{ fontSize: 12, color: "var(--primary)", textDecoration: "none" }}>
                  View request →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function SubRating({ label, n }: { label: string; n: number }) {
  return (
    <div>
      <p style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 3 }}>{label}</p>
      <Stars n={n} />
    </div>
  );
}
