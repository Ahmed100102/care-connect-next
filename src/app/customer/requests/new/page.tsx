"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  requests as reqApi,
  categories as catApi,
  addresses as addrApi,
  nurses as nurseApi,
  Category,
  Address,
  NurseListItem,
} from "@/lib/api";
import { Input, Textarea, Select } from "@/components/ui/Fields";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { toast } from "sonner";
import { ArrowLeft, MapPin, Calendar, FileText, UserCheck } from "lucide-react";
import Link from "next/link";

function NewRequestForm() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const nurseId      = searchParams.get("nurseId") ?? "";

  const [cats, setCats]           = useState<Category[]>([]);
  const [addrs, setAddrs]         = useState<Address[]>([]);
  const [targetNurse, setTargetNurse] = useState<NurseListItem | null>(null);
  const [loading, setLoading]     = useState(false);
  const [nurseLoading, setNurseLoading] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    categoryId: "",
    addressId: "",
    desiredDate: "",
    patientNotes: "",
    mode: "broadcast" as "broadcast" | "direct",
    nurseProfileId: "",
  });

  // Load categories + addresses
  useEffect(() => {
    Promise.all([catApi.list(), addrApi.list()]).then(([c, a]) => {
      setCats(c);
      setAddrs(a);
      if (a.length) setForm(f => ({ ...f, addressId: a.find(x => x.isDefault)?.id ?? a[0].id }));
    });
  }, []);

  // If a nurseId was passed via query param, load that nurse and switch to direct mode
  useEffect(() => {
    if (!nurseId) return;
    setNurseLoading(true);
    nurseApi.get(nurseId).then(n => {
      setTargetNurse(n);
      setForm(f => ({ ...f, mode: "direct", nurseProfileId: n.id }));
    }).catch(() => {
      toast.error("Could not load nurse profile");
    }).finally(() => setNurseLoading(false));
  }, [nurseId]);

  const set = (k: keyof typeof form) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Title is required"); return; }
    setLoading(true);
    try {
      const payload: Record<string, unknown> = {
        title:       form.title,
        description: form.description || undefined,
        categoryId:  form.categoryId  || undefined,
        addressId:   form.addressId   || undefined,
        desiredDate: form.desiredDate  || undefined,
        patientNotes: form.patientNotes || undefined,
        type: "custom",
        mode: form.mode,
      };
      if (form.mode === "direct" && form.nurseProfileId) {
        payload.nurseProfileId = form.nurseProfileId;
      }
      const req = await reqApi.create(payload);
      toast.success("Request created");
      router.push(`/customer/requests/${req.id}`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to create request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 640, margin: "0 auto" }}>
      <div style={{ marginBottom: 24 }}>
        <Link
          href="/customer/requests"
          style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            fontSize: 13, color: "var(--text-3)", textDecoration: "none", marginBottom: 12,
          }}
        >
          <ArrowLeft size={14} /> Back to requests
        </Link>
        <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.02em" }}>New Care Request</h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>
          {nurseId
            ? "Send a direct care request to the nurse below."
            : "Describe what you need and nurses in your area will respond."}
        </p>
      </div>

      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 0 }}>

        {/* ── Pre-selected nurse banner (direct mode from marketplace) ── */}
        {nurseId && (
          <div style={{
            backgroundColor: "var(--surface)", border: "1.5px solid var(--primary)",
            borderRadius: 12, padding: "14px 18px", marginBottom: 16,
            display: "flex", alignItems: "center", gap: 14,
          }}>
            <UserCheck size={20} color="var(--primary)" />
            {nurseLoading ? (
              <p style={{ fontSize: 13, color: "var(--text-3)" }}>Loading nurse…</p>
            ) : targetNurse ? (
              <>
                <Avatar name={targetNurse.user?.name} size={40} />
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 13, fontWeight: 700, margin: 0 }}>
                    Direct request to {targetNurse.user?.name}
                  </p>
                  <div style={{ display: "flex", gap: 8, marginTop: 4, alignItems: "center" }}>
                    <Badge status={targetNurse.availStatus} size="sm" />
                    {targetNurse.serviceCity && (
                      <span style={{ fontSize: 12, color: "var(--text-3)" }}>{targetNurse.serviceCity}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTargetNurse(null);
                    setForm(f => ({ ...f, mode: "broadcast", nurseProfileId: "" }));
                    router.replace("/customer/requests/new");
                  }}
                  style={{
                    fontSize: 12, color: "var(--text-3)", background: "none",
                    border: "none", cursor: "pointer", padding: "4px 8px",
                  }}
                >
                  Remove
                </button>
              </>
            ) : (
              <p style={{ fontSize: 13, color: "var(--text-3)" }}>Nurse not found.</p>
            )}
          </div>
        )}

        {/* Card: Basic info */}
        <Section title="Request details" icon={<FileText size={15} />}>
          <Input
            label="Title"
            required
            placeholder="e.g. Daily wound dressing for 2 weeks"
            value={form.title}
            onChange={set("title")}
          />
          <Textarea
            label="Description"
            placeholder="Describe the care you need in detail…"
            value={form.description}
            onChange={set("description")}
            rows={4}
          />
          <Select
            label="Category (optional)"
            value={form.categoryId}
            onChange={set("categoryId")}
            options={[
              { value: "", label: "— Select category —" },
              ...cats.map(c => ({ value: c.id, label: `${c.icon ?? ""} ${c.name}`.trim() })),
            ]}
          />
        </Section>

        {/* Card: Location & date */}
        <Section title="Location & time" icon={<MapPin size={15} />}>
          {addrs.length > 0 ? (
            <Select
              label="Service address"
              value={form.addressId}
              onChange={set("addressId")}
              options={addrs.map(a => ({ value: a.id, label: `${a.label} — ${a.street}, ${a.city}` }))}
            />
          ) : (
            <div style={{
              padding: "12px 14px",
              backgroundColor: "var(--primary-muted)",
              borderRadius: 10, fontSize: 13, color: "var(--primary)",
            }}>
              No saved addresses.{" "}
              <Link href="/customer/addresses" style={{ fontWeight: 600, color: "var(--primary)" }}>
                Add one
              </Link>{" "}
              first.
            </div>
          )}
          <Input
            label="Desired date (optional)"
            type="date"
            value={form.desiredDate}
            onChange={set("desiredDate")}
            icon={<Calendar size={14} />}
          />
        </Section>

        {/* Card: Patient notes */}
        <Section title="Patient notes (optional)" icon={<FileText size={15} />}>
          <Textarea
            label="Medical / patient notes"
            hint="Visible only to nurses you connect with"
            placeholder="Allergies, conditions, medications, access instructions…"
            value={form.patientNotes}
            onChange={set("patientNotes")}
            rows={3}
          />
        </Section>

        {/* Broadcast / direct mode selector — hide if nurse is pre-selected */}
        {!targetNurse && (
          <div style={{
            backgroundColor: "var(--surface)", border: "1px solid var(--border)",
            borderRadius: 12, padding: "16px 20px", marginBottom: 20,
          }}>
            <p style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>How to match with nurses</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {(["broadcast", "direct"] as const).map(m => (
                <label key={m} style={{ display: "flex", alignItems: "flex-start", gap: 10, cursor: "pointer" }}>
                  <input
                    type="radio"
                    name="mode"
                    value={m}
                    checked={form.mode === m}
                    onChange={() => setForm(f => ({ ...f, mode: m }))}
                    style={{ marginTop: 2 }}
                  />
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 500 }}>
                      {m === "broadcast" ? "Broadcast to all nearby nurses" : "Direct request to a specific nurse"}
                    </p>
                    <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 2 }}>
                      {m === "broadcast"
                        ? "Your request is sent to all available nurses matching your category. Best for finding the right fit."
                        : "You choose a specific nurse. They are notified directly."}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </div>
        )}

        <Button type="submit" loading={loading} style={{ alignSelf: "flex-end" }}>
          Submit request
        </Button>
      </form>
    </div>
  );
}

export default function NewRequestPage() {
  return (
    <Suspense fallback={<div style={{ padding: 40, color: "var(--text-3)", fontSize: 14 }}>Loading…</div>}>
      <NewRequestForm />
    </Suspense>
  );
}

function Section({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div style={{
      backgroundColor: "var(--surface)", border: "1px solid var(--border)",
      borderRadius: 12, padding: "18px 20px", marginBottom: 16,
      display: "flex", flexDirection: "column", gap: 14,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
        <span style={{ color: "var(--text-3)" }}>{icon}</span>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: "var(--text-2)" }}>{title}</h3>
      </div>
      {children}
    </div>
  );
}
