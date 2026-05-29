"use client";

import React, { useEffect, useState } from "react";
import { nurses as nurseApi, auth, NurseProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Select } from "@/components/ui/Fields";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { Save, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export default function NurseSettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [profile, setProfile] = useState<NurseProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [availStatus, setAvailStatus] = useState("available");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    nurseApi.myProfile().then(p => {
      setProfile(p);
      setAvailStatus(p.availStatus);
    }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await nurseApi.updateProfile({ availStatus: availStatus as NurseProfile["availStatus"] });
      toast.success("Settings saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  if (loading) return <PageLoader />;

  return (
    <div style={{ maxWidth: 480, margin: "0 auto" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: 24 }}>Settings</h2>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 20px" }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)", marginBottom: 14 }}>Availability</h3>
          <Select
            label="Status"
            value={availStatus}
            onChange={e => setAvailStatus(e.target.value)}
            options={[
              { value: "available", label: "Available — accepting new requests" },
              { value: "busy", label: "Busy — limited availability" },
              { value: "offline", label: "Offline — not accepting requests" },
            ]}
          />
          <div style={{ marginTop: 14 }}>
            <Button onClick={save} loading={saving} icon={<Save size={14} />} size="sm">
              Save
            </Button>
          </div>
        </div>

        <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 20px" }}>
          <h3 style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)", marginBottom: 4 }}>Account</h3>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 14 }}>{user?.email}</p>
          <Button variant="danger" icon={<LogOut size={14} />} size="sm" onClick={handleLogout}>
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}
