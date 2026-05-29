"use client";

import React, { useEffect, useState } from "react";
import { nurses as nurseApi, auth, NurseProfile } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Input, Textarea, Select } from "@/components/ui/Fields";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { Save, User, Phone, Star } from "lucide-react";

export default function NurseProfilePage() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<NurseProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [userForm, setUserForm] = useState({ name: "", phone: "" });
  const [nurseForm, setNurseForm] = useState({
    bio: "", licenseNumber: "", yearsExperience: "",
    languages: "", serviceCity: "", availStatus: "available",
  });

  useEffect(() => {
    Promise.all([nurseApi.myProfile()]).then(([p]) => {
      setProfile(p);
      setNurseForm({
        bio: p.bio ?? "",
        licenseNumber: p.licenseNumber ?? "",
        yearsExperience: p.yearsExperience?.toString() ?? "",
        languages: p.languages ?? "",
        serviceCity: p.serviceCity ?? "",
        availStatus: p.availStatus ?? "available",
      });
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (user) setUserForm({ name: user.name ?? "", phone: user.phone ?? "" });
  }, [user]);

  const setU = (k: keyof typeof userForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setUserForm(f => ({ ...f, [k]: e.target.value }));

  const setN = (k: keyof typeof nurseForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setNurseForm(f => ({ ...f, [k]: e.target.value }));

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await auth.updateMe({ name: userForm.name, phone: userForm.phone || undefined });
      await nurseApi.updateProfile({
        bio: nurseForm.bio || undefined,
        licenseNumber: nurseForm.licenseNumber || undefined,
        yearsExperience: nurseForm.yearsExperience ? parseInt(nurseForm.yearsExperience) : undefined,
        languages: nurseForm.languages || undefined,
        serviceCity: nurseForm.serviceCity || undefined,
        availStatus: nurseForm.availStatus as NurseProfile["availStatus"],
      });
      await refreshUser();
      toast.success("Profile saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user) return <PageLoader />;

  return (
    <div style={{ maxWidth: 580, margin: "0 auto" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: 24 }}>My Profile</h2>

      {/* Header card */}
      <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: "20px 24px", marginBottom: 20, display: "flex", alignItems: "center", gap: 16 }}>
        <Avatar name={user.name} size={64} />
        <div style={{ flex: 1 }}>
          <p style={{ fontSize: 17, fontWeight: 700 }}>{user.name}</p>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 3 }}>{user.email}</p>
          <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
            <Badge status={profile?.availStatus ?? "offline"} size="sm" />
            <Badge status={profile?.verifyStatus ?? "pending"} size="sm" />
            {profile?.avgRating && (
              <span style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12 }}>
                <Star size={12} fill="#F59E0B" color="#F59E0B" />
                {profile.avgRating.toFixed(1)} ({profile.reviewCount})
              </span>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={save} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Personal */}
        <Card title="Personal info">
          <Input label="Full name" required value={userForm.name} onChange={setU("name")} icon={<User size={14} />} />
          <Input label="Email" value={user.email} disabled hint="Email cannot be changed" />
          <Input label="Phone" value={userForm.phone} onChange={setU("phone")} placeholder="+213 …" icon={<Phone size={14} />} />
        </Card>

        {/* Professional */}
        <Card title="Professional details">
          <Textarea label="Bio" placeholder="Describe your experience, specialties, approach…" value={nurseForm.bio} onChange={setN("bio")} rows={3} />
          <Input label="License number" value={nurseForm.licenseNumber} onChange={setN("licenseNumber")} placeholder="e.g. RN-2024-001" />
          <Input label="Years of experience" type="number" min="0" value={nurseForm.yearsExperience} onChange={setN("yearsExperience")} placeholder="e.g. 5" />
          <Input label="Languages spoken" value={nurseForm.languages} onChange={setN("languages")} placeholder="e.g. Arabic, French, English" />
          <Input label="Service city" value={nurseForm.serviceCity} onChange={setN("serviceCity")} placeholder="e.g. Tunis" />
        </Card>

        {/* Availability */}
        <Card title="Availability">
          <Select
            label="Status"
            value={nurseForm.availStatus}
            onChange={setN("availStatus")}
            options={[
              { value: "available", label: "Available" },
              { value: "busy", label: "Busy" },
              { value: "offline", label: "Offline" },
            ]}
          />
        </Card>

        <div style={{ display: "flex", justifyContent: "flex-end" }}>
          <Button type="submit" loading={saving} icon={<Save size={14} />}>Save changes</Button>
        </div>
      </form>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "18px 20px", display: "flex", flexDirection: "column", gap: 12 }}>
      <h3 style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)" }}>{title}</h3>
      {children}
    </div>
  );
}
