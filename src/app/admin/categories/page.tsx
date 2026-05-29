"use client";

import React, { useEffect, useState } from "react";
import { categories as catApi, adminApi, Category } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Fields";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { Plus, Trash2, GripVertical, X } from "lucide-react";

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = () => catApi.list().then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const remove = async (id: string) => {
    if (!confirm("Delete this category?")) return;
    try {
      await adminApi.deleteCategory(id);
      toast.success("Category deleted");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Categories</h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>Service categories shown to customers</p>
        </div>
        <Button icon={<Plus size={14} />} onClick={() => setShowForm(true)} size="sm">Add category</Button>
      </div>

      {showForm && (
        <CategoryForm onClose={() => setShowForm(false)} onDone={() => { setShowForm(false); load(); }} />
      )}

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No categories yet</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {items.map(c => (
            <div key={c.id} style={{
              backgroundColor: "var(--surface)", border: "1px solid var(--border)",
              borderRadius: 10, padding: "12px 16px",
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <GripVertical size={14} color="var(--text-3)" style={{ flexShrink: 0 }} />
              <div style={{
                width: 34, height: 34, borderRadius: 8, backgroundColor: "var(--primary-muted)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0
              }}>
                {c.icon ?? "🏥"}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, fontWeight: 600 }}>{c.name}</p>
                {c.description && <p style={{ fontSize: 12, color: "var(--text-3)", marginTop: 1 }}>{c.description}</p>}
              </div>
              <div style={{ display: "flex", gap: 6 }}>
                <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 99, backgroundColor: c.isActive ? "#F0FDF4" : "#F9FAFB", color: c.isActive ? "#15803D" : "#6B7280" }}>
                  {c.isActive ? "Active" : "Hidden"}
                </span>
                <button onClick={() => remove(c.id)} style={{ padding: 5, borderRadius: 7, border: "1px solid var(--border)", backgroundColor: "transparent", cursor: "pointer" }}>
                  <Trash2 size={13} color="var(--danger)" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CategoryForm({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [form, setForm] = useState({ name: "", icon: "", description: "" });
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) { toast.error("Name is required"); return; }
    setLoading(true);
    try {
      await adminApi.createCategory({ name: form.name, icon: form.icon || undefined, description: form.description || undefined, isActive: true, order: 0 });
      toast.success("Category created");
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
        <h3 style={{ fontSize: 14, fontWeight: 600 }}>New category</h3>
        <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer" }}>
          <X size={16} color="var(--text-3)" />
        </button>
      </div>
      <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 80px", gap: 10 }}>
          <Input label="Name" required value={form.name} onChange={set("name")} placeholder="e.g. Wound Care" />
          <Input label="Icon (emoji)" value={form.icon} onChange={set("icon")} placeholder="🩹" />
        </div>
        <Textarea label="Description" value={form.description} onChange={set("description")} rows={2} placeholder="Brief description…" />
        <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
          <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Create</Button>
        </div>
      </form>
    </div>
  );
}
