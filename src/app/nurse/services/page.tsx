"use client";

import React, { useEffect, useState } from "react";
import { nurses as nurseApi, categories as catApi, NurseService, Category } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input, Textarea, Select } from "@/components/ui/Fields";
import { Badge } from "@/components/ui/Badge";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { Plus, Stethoscope, Trash2, Edit2, X, Check } from "lucide-react";

export default function NurseServicesPage() {
  const [services, setServices] = useState<NurseService[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);

  const load = async () => {
    const [s, c] = await Promise.all([nurseApi.myServices(), catApi.list()]);
    setServices(s);
    setCats(c);
  };
  useEffect(() => { load().finally(() => setLoading(false)); }, []);

  const remove = async (id: string) => {
    if (!confirm("Delete this service?")) return;
    try {
      await nurseApi.deleteService(id);
      toast.success("Service deleted");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  const toggleActive = async (svc: NurseService) => {
    try {
      await nurseApi.updateService(svc.id, { isActive: !svc.isActive });
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div style={{ maxWidth: 660, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>My Services</h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>Services you offer to customers</p>
        </div>
        <Button icon={<Plus size={14} />} onClick={() => { setShowForm(true); setEditId(null); }} size="sm">
          Add service
        </Button>
      </div>

      {(showForm || editId) && (
        <ServiceForm
          cats={cats}
          service={editId ? services.find(s => s.id === editId) : undefined}
          onClose={() => { setShowForm(false); setEditId(null); }}
          onDone={() => { setShowForm(false); setEditId(null); load(); }}
        />
      )}

      {services.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <Stethoscope size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No services yet</p>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>Add services so customers know what you offer.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {services.map(svc => (
            <div key={svc.id} style={{
              backgroundColor: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 12, padding: "14px 18px",
              display: "flex", alignItems: "center", gap: 14,
              opacity: svc.isActive ? 1 : 0.6,
            }}>
              <div style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: "var(--primary-muted)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                <Stethoscope size={17} color="var(--primary)" />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <p style={{ fontSize: 14, fontWeight: 600 }}>{svc.title}</p>
                  {svc.category && <span style={{ fontSize: 11, color: "var(--text-3)", backgroundColor: "var(--bg)", padding: "2px 8px", borderRadius: 99 }}>{svc.category.name}</span>}
                  <span style={{ fontSize: 11, fontWeight: 500, backgroundColor: svc.isActive ? "#F0FDF4" : "#F9FAFB", color: svc.isActive ? "#15803D" : "#6B7280", padding: "2px 8px", borderRadius: 99 }}>
                    {svc.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                {svc.description && <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{svc.description}</p>}
                <div style={{ display: "flex", gap: 12, marginTop: 4 }}>
                  <span style={{ fontSize: 12, color: "var(--text-3)" }}>
                    {svc.priceMode === "negotiable" ? "Price: negotiable" : `${svc.priceFrom?.toLocaleString()} – ${svc.priceTo?.toLocaleString()} TND`}
                  </span>
                  {svc.durationMin && <span style={{ fontSize: 12, color: "var(--text-3)" }}>{svc.durationMin} min</span>}
                </div>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                <button onClick={() => toggleActive(svc)} title={svc.isActive ? "Deactivate" : "Activate"}
                  style={{ padding: 6, borderRadius: 7, border: "1px solid var(--border)", backgroundColor: "transparent", cursor: "pointer" }}>
                  <Check size={14} color={svc.isActive ? "var(--success)" : "var(--text-3)"} />
                </button>
                <button onClick={() => { setEditId(svc.id); setShowForm(false); }} title="Edit"
                  style={{ padding: 6, borderRadius: 7, border: "1px solid var(--border)", backgroundColor: "transparent", cursor: "pointer" }}>
                  <Edit2 size={14} color="var(--text-3)" />
                </button>
                <button onClick={() => remove(svc.id)} title="Delete"
                  style={{ padding: 6, borderRadius: 7, border: "1px solid var(--border)", backgroundColor: "transparent", cursor: "pointer" }}>
                  <Trash2 size={14} color="var(--danger)" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ServiceForm({ cats, service, onClose, onDone }: {
  cats: Category[]; service?: NurseService; onClose: () => void; onDone: () => void;
}) {
  const [form, setForm] = useState({
    title: service?.title ?? "",
    description: service?.description ?? "",
    categoryId: service?.categoryId ?? "",
    priceMode: service?.priceMode ?? "negotiable",
    priceFrom: service?.priceFrom?.toString() ?? "",
    priceTo: service?.priceTo?.toString() ?? "",
    durationMin: service?.durationMin?.toString() ?? "",
  });
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) { toast.error("Title is required"); return; }
    setLoading(true);
    try {
      const data = {
        title: form.title,
        description: form.description || undefined,
        categoryId: form.categoryId || undefined,
        priceMode: form.priceMode as "negotiable" | "fixed",
        priceFrom: form.priceFrom ? parseFloat(form.priceFrom) : undefined,
        priceTo: form.priceTo ? parseFloat(form.priceTo) : undefined,
        durationMin: form.durationMin ? parseInt(form.durationMin) : undefined,
      };
      if (service) {
        await nurseApi.updateService(service.id, data);
        toast.success("Service updated");
      } else {
        await nurseApi.createService({ ...data, category: undefined } as Parameters<typeof nurseApi.createService>[0]);
        toast.success("Service created");
      }
      onDone();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ backgroundColor: "var(--surface)", border: "2px solid var(--primary)", borderRadius: 12, padding: "18px 20px", marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600 }}>{service ? "Edit service" : "New service"}</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <X size={16} color="var(--text-3)" />
        </button>
      </div>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <Input label="Service title" required value={form.title} onChange={set("title")} placeholder="e.g. Daily wound care" />
        <Textarea label="Description" value={form.description} onChange={set("description")} rows={2} placeholder="Brief description…" />
        <Select label="Category" value={form.categoryId} onChange={set("categoryId")}
          options={[{ value: "", label: "— No category —" }, ...cats.map(c => ({ value: c.id, label: c.name }))]} />
        <Select label="Pricing" value={form.priceMode} onChange={set("priceMode")}
          options={[{ value: "negotiable", label: "Negotiable (discussed in chat)" }, { value: "fixed", label: "Fixed range" }]} />
        {form.priceMode === "fixed" && (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <Input label="Price from (DZD)" type="number" value={form.priceFrom} onChange={set("priceFrom")} placeholder="e.g. 3000" />
            <Input label="Price to (DZD)" type="number" value={form.priceTo} onChange={set("priceTo")} placeholder="e.g. 6000" />
          </div>
        )}
        <Input label="Duration (minutes, optional)" type="number" value={form.durationMin} onChange={set("durationMin")} placeholder="e.g. 60" />
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>{service ? "Save changes" : "Add service"}</Button>
        </div>
      </form>
    </div>
  );
}
