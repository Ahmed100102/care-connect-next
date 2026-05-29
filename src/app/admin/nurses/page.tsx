"use client";

import React, { useEffect, useState } from "react";
import { adminApi, AdminNurseItem } from "@/lib/api";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Spinner";
import { Stethoscope, Star, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminNursesPage() {
  const [items, setItems] = useState<AdminNurseItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string | number> = { page, page_size: PAGE_SIZE };
    if (search) params.search = search;
    adminApi.nurses(params).then(r => { setItems(r.data); setTotal(r.total); }).finally(() => setLoading(false));
  }, [page, search]);

  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Nurses</h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>{total} registered nurses</p>
        </div>
        <div style={{ position: "relative" }}>
          <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-3)" }} />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search nurses…"
            style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 9, border: "1px solid var(--border)", fontSize: 13, outline: "none", backgroundColor: "var(--surface)", width: 220 }} />
        </div>
      </div>

      {loading ? <PageLoader /> : items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <Stethoscope size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No nurses found</p>
        </div>
      ) : (
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["Nurse", "City", "Verify", "Status", "Rating", "Joined"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 12, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((n, i) => (
                <tr key={n.id} style={{ borderBottom: i < items.length - 1 ? "1px solid var(--border)" : "none", transition: "background 0.08s" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--bg)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                >
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar name={n.name} size={32} />
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600 }}>{n.name ?? "—"}</p>
                        <p style={{ fontSize: 12, color: "var(--text-3)" }}>{n.email ?? "—"}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-3)" }}>{n.serviceCity ?? "—"}</td>
                  <td style={{ padding: "12px 16px" }}><Badge status={n.verifyStatus} size="sm" /></td>
                  <td style={{ padding: "12px 16px" }}><Badge status={n.availStatus} size="sm" /></td>
                  <td style={{ padding: "12px 16px" }}>
                    {n.avgRating ? (
                      <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 13 }}>
                        <Star size={12} fill="#F59E0B" color="#F59E0B" />
                        {n.avgRating.toFixed(1)}
                      </span>
                    ) : <span style={{ fontSize: 13, color: "var(--text-3)" }}>—</span>}
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-3)" }}>{formatDate(n.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > PAGE_SIZE && (
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 16 }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 13, cursor: "pointer", opacity: page === 1 ? 0.4 : 1, backgroundColor: "var(--surface)" }}>
            Previous
          </button>
          <button onClick={() => setPage(p => p + 1)} disabled={items.length < PAGE_SIZE}
            style={{ padding: "6px 14px", borderRadius: 8, border: "1px solid var(--border)", fontSize: 13, cursor: "pointer", opacity: items.length < PAGE_SIZE ? 0.4 : 1, backgroundColor: "var(--surface)" }}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
