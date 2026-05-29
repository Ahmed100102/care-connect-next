"use client";

import React, { useEffect, useState } from "react";
import { adminApi, AdminUserItem } from "@/lib/api";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Spinner";
import { Users, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminUsersPage() {
  const [items, setItems] = useState<AdminUserItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 20;

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string | number> = { page, page_size: PAGE_SIZE };
    if (search) params.search = search;
    adminApi.users(params).then(r => { setItems(r.data); setTotal(r.total); }).finally(() => setLoading(false));
  }, [page, search]);

  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Users</h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>{total} total users</p>
        </div>
        <div style={{ position: "relative" }}>
          <Search size={14} style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "var(--text-3)" }} />
          <input
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search users…"
            style={{ paddingLeft: 32, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 9, border: "1px solid var(--border)", fontSize: 13, outline: "none", backgroundColor: "var(--surface)", width: 220 }}
          />
        </div>
      </div>

      {loading ? <PageLoader /> : items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <Users size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No users found</p>
        </div>
      ) : (
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["User", "Role", "Phone", "Joined", "Active"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 16px", fontSize: 12, fontWeight: 600, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {items.map((u, i) => (
                <tr key={u.id} style={{ borderBottom: i < items.length - 1 ? "1px solid var(--border)" : "none", transition: "background 0.08s" }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--bg)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
                >
                  <td style={{ padding: "12px 16px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <Avatar name={u.name} size={32} />
                      <div>
                        <p style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</p>
                        <p style={{ fontSize: 12, color: "var(--text-3)" }}>{u.email}</p>
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{ fontSize: 12, fontWeight: 500, padding: "2px 10px", borderRadius: 99, backgroundColor: "var(--bg)", color: "var(--text-2)" }}>
                      {u.role}
                    </span>
                  </td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-3)" }}>{u.phone ?? "—"}</td>
                  <td style={{ padding: "12px 16px", fontSize: 13, color: "var(--text-3)" }}>{formatDate(u.createdAt)}</td>
                  <td style={{ padding: "12px 16px" }}>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 99,
                      backgroundColor: u.isActive !== false ? "#F0FDF4" : "#FEF2F2",
                      color: u.isActive !== false ? "#15803D" : "#B91C1C"
                    }}>
                      {u.isActive !== false ? "Active" : "Inactive"}
                    </span>
                  </td>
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
