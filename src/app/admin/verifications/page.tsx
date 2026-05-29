"use client";

import React, { useEffect, useState } from "react";
import { adminApi, AdminNurseItem } from "@/lib/api";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { ShieldCheck, CheckCircle, XCircle } from "lucide-react";
import { formatDate } from "@/lib/utils";

export default function AdminVerificationsPage() {
  const [items, setItems] = useState<AdminNurseItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actingId, setActingId] = useState<string | null>(null);

  const load = () => {
    setLoading(true);
    adminApi.verifications({ page: 1, page_size: 50 }).then(r => {
      setItems(r.data);
      setTotal(r.total);
    }).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const verify = async (id: string, status: "approved" | "rejected") => {
    if (!confirm(`${status === "approved" ? "Approve" : "Reject"} this nurse?`)) return;
    setActingId(id);
    try {
      await adminApi.verifyNurse(id, status);
      toast.success(status === "approved" ? "Nurse approved" : "Nurse rejected");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setActingId(null);
    }
  };

  if (loading) return <PageLoader />;

  const pending = items.filter(n => n.verifyStatus === "pending");

  return (
    <div style={{ width: "100%" }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>Verifications</h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>
          {pending.length} pending review{pending.length !== 1 ? "s" : ""}
        </p>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <ShieldCheck size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No pending verifications</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {items.map(n => (
            <div key={n.id} style={{
              backgroundColor: "var(--surface)", border: "1px solid",
              borderColor: n.verifyStatus === "pending" ? "var(--warning)" : "var(--border)",
              borderRadius: 12, padding: "14px 18px",
              display: "flex", alignItems: "center", gap: 14,
            }}>
              <Avatar name={n.name} size={40} />
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ fontSize: 14, fontWeight: 600 }}>{n.name ?? "—"}</p>
                <div style={{ display: "flex", gap: 12, marginTop: 3 }}>
                  <span style={{ fontSize: 12, color: "var(--text-3)" }}>{n.email ?? "—"}</span>
                  {n.serviceCity && <span style={{ fontSize: 12, color: "var(--text-3)" }}>{n.serviceCity}</span>}
                  <span style={{ fontSize: 12, color: "var(--text-3)" }}>{formatDate(n.createdAt)}</span>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Badge status={n.verifyStatus} size="sm" />
                {n.verifyStatus === "pending" && (
                  <>
                    <Button
                      size="sm" variant="primary"
                      icon={<CheckCircle size={13} />}
                      loading={actingId === n.id}
                      onClick={() => verify(n.id, "approved")}
                    >
                      Approve
                    </Button>
                    <Button
                      size="sm" variant="danger"
                      icon={<XCircle size={13} />}
                      loading={actingId === n.id}
                      onClick={() => verify(n.id, "rejected")}
                    >
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
