"use client";

import React, { useEffect, useState } from "react";
import { adminApi, Report } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { Avatar } from "@/components/ui/Avatar";
import { toast } from "sonner";
import { AlertTriangle } from "lucide-react";
import { formatDate } from "@/lib/utils";

const FILTERS = ["all", "open", "reviewing", "resolved", "dismissed"];

export default function AdminReportsPage() {
  const [items, setItems] = useState<Report[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState("open");
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    const params: Record<string, string | number> = { page: 1, page_size: 30 };
    if (filter !== "all") params.status = filter;
    adminApi.reports(params).then(r => { setItems(r.data); setTotal(r.total); }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const updateStatus = async (id: string, status: string) => {
    setActingId(id);
    try {
      await adminApi.updateReport(id, status);
      toast.success("Report updated");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setActingId(null);
    }
  };

  return (
    <div style={{ width: "100%" }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Reports</h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>{total} reports</p>
      </div>

      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: "5px 14px", borderRadius: 99, fontSize: 12, fontWeight: 500, cursor: "pointer", border: "1px solid", transition: "all 0.12s",
            borderColor: filter === f ? "var(--primary)" : "var(--border)",
            backgroundColor: filter === f ? "var(--primary-muted)" : "var(--surface)",
            color: filter === f ? "var(--primary)" : "var(--text-2)",
          }}>
            {f === "all" ? "All" : f}
          </button>
        ))}
      </div>

      {loading ? <PageLoader /> : items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <AlertTriangle size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No reports found</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {items.map(r => (
            <div key={r.id} style={{
              backgroundColor: "var(--surface)", border: "1px solid",
              borderColor: r.status === "open" ? "var(--danger-muted, #FCA5A5)" : "var(--border)",
              borderRadius: 12, padding: "14px 18px"
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                    <Avatar name={r.reporter?.name} size={30} />
                    <div>
                      <p style={{ fontSize: 13, fontWeight: 600 }}>{r.reporter?.name ?? "Unknown"}</p>
                      <p style={{ fontSize: 11, color: "var(--text-3)" }}>Reported {formatDate(r.createdAt)}</p>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: "var(--danger, #B91C1C)", marginBottom: 4 }}>{r.reason}</p>
                  {r.details && <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.5 }}>{r.details}</p>}
                  <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 6 }}>
                    Target: {r.targetType} #{r.targetId.slice(0, 8)}
                  </p>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 8 }}>
                  <Badge status={r.status} size="sm" />
                  {r.status === "open" && (
                    <div style={{ display: "flex", gap: 6 }}>
                      <Button size="sm" variant="outline" loading={actingId === r.id} onClick={() => updateStatus(r.id, "reviewing")}>
                        Review
                      </Button>
                      <Button size="sm" variant="ghost" loading={actingId === r.id} onClick={() => updateStatus(r.id, "dismissed")}>
                        Dismiss
                      </Button>
                    </div>
                  )}
                  {r.status === "reviewing" && (
                    <Button size="sm" variant="primary" loading={actingId === r.id} onClick={() => updateStatus(r.id, "resolved")}>
                      Mark resolved
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
