"use client";

import React, { useEffect, useState } from "react";
import { requests as reqApi, ServiceRequest } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Spinner";
import Link from "next/link";
import { Plus, ClipboardList } from "lucide-react";
import { formatDate } from "@/lib/utils";

const FILTERS = ["all", "pending", "accepted", "in_progress", "completed", "cancelled"];

export default function CustomerRequestsPage() {
  const [items, setItems] = useState<ServiceRequest[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string | number> = { page, page_size: 20 };
    if (filter !== "all") params.status = filter;
    reqApi.list(params).then((r) => { setItems(r.data); setTotal(r.total); }).finally(() => setLoading(false));
  }, [filter, page]);

  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>My Requests</h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>{total} total requests</p>
        </div>
        <Link href="/customer/requests/new" style={{
          display: "flex", alignItems: "center", gap: 6, padding: "8px 14px",
          backgroundColor: "var(--primary)", color: "#fff", borderRadius: 9,
          fontSize: 13, fontWeight: 500, textDecoration: "none",
        }}>
          <Plus size={14} /> New request
        </Link>
      </div>

      {/* Filter pills */}
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {FILTERS.map((f) => (
          <button key={f} onClick={() => { setFilter(f); setPage(1); }}
            style={{
              padding: "5px 14px", borderRadius: 99, fontSize: 12, fontWeight: 500, cursor: "pointer",
              border: "1px solid", transition: "all 0.12s",
              borderColor: filter === f ? "var(--primary)" : "var(--border)",
              backgroundColor: filter === f ? "var(--primary-muted)" : "var(--surface)",
              color: filter === f ? "var(--primary)" : "var(--text-2)",
            }}>
            {f === "all" ? "All" : f.replace("_", " ")}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <ClipboardList size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No requests found</p>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>
            {filter !== "all" ? "Try a different filter" : "Create your first care request"}
          </p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {items.map((req) => (
            <Link key={req.id} href={`/customer/requests/${req.id}`} style={{ textDecoration: "none" }}>
              <div style={{
                backgroundColor: "var(--surface)", border: "1px solid var(--border)",
                borderRadius: 11, padding: "14px 18px",
                display: "flex", alignItems: "center", gap: 14,
                transition: "border-color 0.12s, box-shadow 0.12s",
              }}
                onMouseEnter={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "var(--primary)"; el.style.boxShadow = "0 2px 12px rgba(14,124,110,0.08)"; }}
                onMouseLeave={e => { const el = e.currentTarget as HTMLElement; el.style.borderColor = "var(--border)"; el.style.boxShadow = "none"; }}
              >
                <div style={{
                  width: 36, height: 36, borderRadius: 9,
                  backgroundColor: "var(--primary-muted)",
                  display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
                }}>
                  <ClipboardList size={17} color="var(--primary)" />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, fontWeight: 600, color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{req.title}</p>
                  <div style={{ display: "flex", gap: 12, marginTop: 3 }}>
                    {req.category && <span style={{ fontSize: 12, color: "var(--text-3)" }}>{req.category.icon} {req.category.name}</span>}
                    <span style={{ fontSize: 12, color: "var(--text-3)" }}>{formatDate(req.createdAt)}</span>
                    {req.agreedPrice && <span style={{ fontSize: 12, color: "var(--success)" }}>{req.agreedPrice.toLocaleString()} TND</span>}
                  </div>
                </div>
                <Badge status={req.status} size="sm" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 20 && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 13, cursor: "pointer", opacity: page === 1 ? 0.4 : 1, backgroundColor: "var(--surface)" }}>
            Previous
          </button>
          <button onClick={() => setPage(p => p + 1)} disabled={items.length < 20}
            style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 13, cursor: "pointer", opacity: items.length < 20 ? 0.4 : 1, backgroundColor: "var(--surface)" }}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
