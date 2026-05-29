"use client";

import React, { useEffect, useState } from "react";
import { auth } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/Fields";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { User, Mail, Phone, Save } from "lucide-react";

export default function CustomerProfilePage() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ name: "", phone: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) setForm({ name: user.name ?? "", phone: user.phone ?? "" });
  }, [user]);

  if (!user) return <PageLoader />;

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) { toast.error("Name is required"); return; }
    setLoading(true);
    try {
      await auth.updateMe({ name: form.name, phone: form.phone || undefined });
      await refreshUser();
      toast.success("Profile updated");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 520, margin: "0 auto" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: 24 }}>My Profile</h2>

      {/* Avatar banner */}
      <div style={{
        backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14,
        padding: "24px 24px", marginBottom: 20, display: "flex", alignItems: "center", gap: 16
      }}>
        <Avatar name={user.name} size={64} />
        <div>
          <p style={{ fontSize: 17, fontWeight: 700 }}>{user.name}</p>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 3 }}>{user.email}</p>
          <span style={{
            display: "inline-block", marginTop: 6, fontSize: 11, fontWeight: 600,
            padding: "2px 10px", borderRadius: 99, backgroundColor: "var(--primary-muted)", color: "var(--primary)"
          }}>
            Customer
          </span>
        </div>
      </div>

      {/* Edit form */}
      <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 24px" }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 16, color: "var(--text-2)" }}>Edit details</h3>
        <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Input
            label="Full name"
            required
            value={form.name}
            onChange={set("name")}
            icon={<User size={14} />}
          />
          <Input
            label="Email"
            value={user.email}
            disabled
            hint="Email cannot be changed"
            icon={<Mail size={14} />}
          />
          <Input
            label="Phone number"
            value={form.phone}
            onChange={set("phone")}
            placeholder="+213 …"
            icon={<Phone size={14} />}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 4 }}>
            <Button type="submit" loading={loading} icon={<Save size={14} />}>
              Save changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
