"use client";

import React, { useState } from "react";
import { adminApi } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";
import { Database, RefreshCw, Info } from "lucide-react";

export default function AdminSettingsPage() {
  const [seeding, setSeeding] = useState(false);

  const seed = async () => {
    if (!confirm("Seed the database with sample data? This may create duplicate entries.")) return;
    setSeeding(true);
    try {
      await adminApi.seed();
      toast.success("Database seeded successfully");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to seed");
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: 24 }}>Settings</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <Database size={16} color="var(--primary)" />
            <h3 style={{ fontSize: 14, fontWeight: 600 }}>Database management</h3>
          </div>
          <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.6, marginBottom: 16 }}>
            Seed the database with sample users, nurses, categories, and requests for testing purposes.
          </p>
          <Button onClick={seed} loading={seeding} variant="outline" icon={<RefreshCw size={14} />}>
            Seed database
          </Button>
        </div>

        <div style={{ backgroundColor: "#FFFBEB", border: "1px solid #F59E0B", borderRadius: 12, padding: "14px 18px", display: "flex", gap: 10 }}>
          <Info size={16} color="#D97706" style={{ flexShrink: 0, marginTop: 1 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: "#92400E", marginBottom: 4 }}>Admin panel</p>
            <p style={{ fontSize: 13, color: "#92400E", lineHeight: 1.6 }}>
              This panel is restricted to administrators only. Actions taken here affect all users on the platform.
              Exercise caution when modifying data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
