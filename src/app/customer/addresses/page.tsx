"use client";

import React, { useEffect, useState } from "react";
import { addresses as addrApi, Address, AddressCreate } from "@/lib/api";
import { Input } from "@/components/ui/Fields";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { Plus, MapPin, Trash2, Star, X } from "lucide-react";

export default function CustomerAddressesPage() {
  const [items, setItems] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = () => addrApi.list().then(setItems).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const remove = async (id: string) => {
    if (!confirm("Delete this address?")) return;
    try {
      await addrApi.delete(id);
      toast.success("Address deleted");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  const setDefault = async (addr: Address) => {
    try {
      await addrApi.update(addr.id, { isDefault: true });
      toast.success("Default address updated");
      load();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div style={{ maxWidth: 560, margin: "0 auto" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em" }}>Addresses</h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>Saved service locations</p>
        </div>
        <Button icon={<Plus size={14} />} onClick={() => setShowForm(true)} size="sm">
          Add address
        </Button>
      </div>

      {items.length === 0 ? (
        <div style={{ textAlign: "center", padding: "60px 20px", backgroundColor: "var(--surface)", borderRadius: 12, border: "1px dashed var(--border)" }}>
          <MapPin size={32} color="var(--text-3)" style={{ margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>No saved addresses</p>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 4 }}>Add an address to use when creating care requests.</p>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {items.map(addr => (
            <div key={addr.id} style={{
              backgroundColor: "var(--surface)", border: `1px solid ${addr.isDefault ? "var(--primary)" : "var(--border)"}`,
              borderRadius: 12, padding: "14px 16px",
              display: "flex", alignItems: "center", gap: 12,
            }}>
              <div style={{
                width: 38, height: 38, borderRadius: 10, flexShrink: 0,
                backgroundColor: addr.isDefault ? "var(--primary-muted)" : "var(--bg)",
                display: "flex", alignItems: "center", justifyContent: "center"
              }}>
                <MapPin size={16} color={addr.isDefault ? "var(--primary)" : "var(--text-3)"} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <p style={{ fontSize: 14, fontWeight: 600 }}>{addr.label}</p>
                  {addr.isDefault && (
                    <span style={{ fontSize: 11, fontWeight: 600, color: "var(--primary)", backgroundColor: "var(--primary-muted)", padding: "1px 8px", borderRadius: 99 }}>
                      Default
                    </span>
                  )}
                </div>
                <p style={{ fontSize: 13, color: "var(--text-3)", marginTop: 2 }}>{addr.street}, {addr.city}</p>
              </div>
              <div style={{ display: "flex", gap: 4 }}>
                {!addr.isDefault && (
                  <button
                    onClick={() => setDefault(addr)}
                    title="Set as default"
                    style={{ padding: 6, borderRadius: 7, border: "1px solid var(--border)", backgroundColor: "transparent", cursor: "pointer" }}
                  >
                    <Star size={14} color="var(--text-3)" />
                  </button>
                )}
                <button
                  onClick={() => remove(addr.id)}
                  title="Delete"
                  style={{ padding: 6, borderRadius: 7, border: "1px solid var(--border)", backgroundColor: "transparent", cursor: "pointer" }}
                >
                  <Trash2 size={14} color="var(--danger)" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <AddressFormModal onClose={() => setShowForm(false)} onDone={() => { setShowForm(false); load(); }} />
      )}
    </div>
  );
}

function AddressFormModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [form, setForm] = useState<AddressCreate>({ label: "", street: "", city: "", isDefault: false });
  const [loading, setLoading] = useState(false);

  const set = (k: keyof AddressCreate) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label || !form.street || !form.city) { toast.error("All fields are required"); return; }
    setLoading(true);
    try {
      await addrApi.create(form);
      toast.success("Address added");
      onDone();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ position: "fixed", inset: 0, backgroundColor: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div style={{ backgroundColor: "var(--surface)", borderRadius: 16, padding: 28, width: 420, maxWidth: "90vw" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
          <h3 style={{ fontSize: 16, fontWeight: 700 }}>New Address</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4 }}>
            <X size={18} color="var(--text-3)" />
          </button>
        </div>
        <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Input label="Label" required placeholder="e.g. Home, Work" value={form.label} onChange={set("label")} />
          <Input label="Street" required placeholder="Street address" value={form.street} onChange={set("street")} />
          <Input label="City" required placeholder="City" value={form.city} onChange={set("city")} />
          <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13, cursor: "pointer" }}>
            <input type="checkbox" checked={!!form.isDefault} onChange={e => setForm(f => ({ ...f, isDefault: e.target.checked }))} />
            Set as default address
          </label>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end", marginTop: 4 }}>
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>Save address</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
