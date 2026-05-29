"use client";

import React, { useState } from "react";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { Mail, Lock, User, Phone, Heart } from "lucide-react";
import { toast } from "sonner";

function RegisterForm() {
  const { register } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: "", email: "", password: "", phone: "", role: "customer",
  });

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
        phone: form.phone || undefined,
      });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      {/* Left decorative panel — hidden on mobile */}
      <div className="auth-left" style={leftPanel}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: "auto" }}>
          <div style={logoBox}><Heart size={22} color="#fff" /></div>
          <span style={logoText}>CareConnect</span>
        </div>
        <div>
          <p style={leftQuote}>"Quality care begins with the right nurse."</p>
          <p style={leftSub}>Join thousands of patients and nurses across Tunisia.</p>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: "auto" }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "white", opacity: i === 1 ? 1 : 0.35 }} />
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-right">
        <div style={{ maxWidth: 420, width: "100%" }}>
          {/* Mobile-only logo */}
          <div className="auth-mobile-logo">
            <div style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: "#0E7C6E", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Heart size={18} color="#fff" />
            </div>
            <span style={{ fontSize: 17, fontWeight: 800, color: "#0D1117", letterSpacing: "-0.03em" }}>
              Care<span style={{ color: "#0E7C6E" }}>Connect</span>
            </span>
          </div>

          <h1 style={formTitle}>Create account</h1>
          <p style={formSub}>Get started for free — no credit card required.</p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 28 }}>
            {/* Role selector */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {(["customer", "nurse"] as const).map((r) => (
                <label
                  key={r}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 3,
                    padding: "12px 14px",
                    borderRadius: 10,
                    border: `2px solid ${form.role === r ? "#0E7C6E" : "#DDE1E7"}`,
                    backgroundColor: form.role === r ? "#E4F4F2" : "#fff",
                    cursor: "pointer",
                    transition: "all 0.15s",
                  }}
                >
                  <input type="radio" name="role" value={r} checked={form.role === r} onChange={set("role")} style={{ display: "none" }} />
                  <span style={{ fontSize: 13, fontWeight: 600, color: form.role === r ? "#0E7C6E" : "#374151", textTransform: "capitalize" }}>{r}</span>
                  <span style={{ fontSize: 11, color: "#9CA3AF" }}>
                    {r === "customer" ? "Looking for care" : "Offering services"}
                  </span>
                </label>
              ))}
            </div>

            <FieldRow icon={User} placeholder="Full name" value={form.name} onChange={set("name")} required />
            <FieldRow icon={Mail} type="email" placeholder="Email address" value={form.email} onChange={set("email")} required />
            <FieldRow icon={Phone} type="tel" placeholder="Phone (optional)" value={form.phone} onChange={set("phone")} />
            <FieldRow icon={Lock} type="password" placeholder="Password (min 6 chars)" value={form.password} onChange={set("password")} required minLength={6} />

            <button type="submit" disabled={loading} style={submitBtn(loading)}>
              {loading ? <span style={spinner} /> : null}
              {loading ? "Creating account…" : "Create account"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 13, color: "#6B7280" }}>
            Already have an account?{" "}
            <Link href="/login" style={{ color: "#0E7C6E", fontWeight: 500, textDecoration: "none" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function FieldRow({
  icon: Icon, placeholder, value, onChange, type = "text", required, minLength,
}: {
  icon: React.ElementType;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  required?: boolean;
  minLength?: number;
}) {
  return (
    <div style={{ position: "relative" }}>
      <Icon size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF", pointerEvents: "none" }} />
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        style={{
          width: "100%",
          padding: "10px 13px 10px 36px",
          fontSize: 14,
          borderRadius: 10,
          border: "1px solid #DDE1E7",
          backgroundColor: "#fff",
          color: "#0D1117",
          outline: "none",
          fontFamily: "inherit",
        }}
      />
    </div>
  );
}

export default function RegisterPage() {
  return (
    <AuthProvider>
      <RegisterForm />
    </AuthProvider>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────

const leftPanel: React.CSSProperties = {
  background: "linear-gradient(160deg, #0b5e53 0%, #0E7C6E 60%, #12a08e 100%)",
  padding: "40px 44px",
  display: "flex",
  flexDirection: "column",
  gap: 24,
};

const logoBox: React.CSSProperties = {
  width: 42, height: 42, borderRadius: 12,
  backgroundColor: "rgba(255,255,255,0.15)",
  display: "flex", alignItems: "center", justifyContent: "center",
};

const logoText: React.CSSProperties = {
  fontSize: 18, fontWeight: 700, color: "#fff", letterSpacing: "-0.02em",
};

const leftQuote: React.CSSProperties = {
  fontSize: 26, fontWeight: 700, color: "#fff", lineHeight: 1.35, letterSpacing: "-0.02em",
};

const leftSub: React.CSSProperties = {
  marginTop: 12, fontSize: 14, color: "rgba(255,255,255,0.65)",
};

const formTitle: React.CSSProperties = {
  fontSize: 26, fontWeight: 700, color: "#0D1117", letterSpacing: "-0.02em",
};

const formSub: React.CSSProperties = {
  marginTop: 6, fontSize: 14, color: "#6B7280",
};

const submitBtn = (loading: boolean): React.CSSProperties => ({
  width: "100%", padding: "11px", borderRadius: 10, border: "none",
  backgroundColor: "#0E7C6E", color: "#fff", fontSize: 14, fontWeight: 600,
  cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1,
  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
  fontFamily: "inherit", transition: "opacity 0.15s", marginTop: 4,
});

const spinner: React.CSSProperties = {
  width: 16, height: 16,
  border: "2px solid rgba(255,255,255,0.3)",
  borderTopColor: "#fff",
  borderRadius: "50%",
  animation: "spin 0.7s linear infinite",
};
