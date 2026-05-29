"use client";

import React, { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { AuthProvider } from "@/contexts/AuthContext";
import Link from "next/link";
import { Mail, Lock, Heart, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Login failed");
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
          <p style={leftQuote}>"Compassionate care, at your doorstep."</p>
          <p style={leftSub}>Tunisia's trusted home nursing marketplace.</p>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: "auto" }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", backgroundColor: "white", opacity: i === 0 ? 1 : 0.35 }} />
          ))}
        </div>
      </div>

      {/* Right form panel */}
      <div className="auth-right">
        <div style={{ maxWidth: 380, width: "100%" }}>
          {/* Mobile-only logo */}
          <div className="auth-mobile-logo">
            <div style={{ ...logoBox, backgroundColor: "#0E7C6E", width: 36, height: 36, borderRadius: 10 }}>
              <Heart size={18} color="#fff" />
            </div>
            <span style={{ fontSize: 17, fontWeight: 800, color: "#0D1117", letterSpacing: "-0.03em" }}>
              Care<span style={{ color: "#0E7C6E" }}>Connect</span>
            </span>
          </div>

          <h1 style={formTitle}>Sign in</h1>
          <p style={formSub}>Welcome back — enter your credentials below.</p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 32 }}>
            <div>
              <label style={labelStyle}>Email</label>
              <div style={inputWrap}>
                <Mail size={15} style={inputIcon} />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={inputStyle}
                />
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label style={labelStyle}>Password</label>
                <Link href="/forgot-password" style={linkStyle}>Forgot password?</Link>
              </div>
              <div style={inputWrap}>
                <Lock size={15} style={inputIcon} />
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  style={{ ...inputStyle, paddingRight: 40 }}
                />
                <button type="button" onClick={() => setShowPw(p => !p)} style={eyeBtn}>
                  {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} style={submitBtn(loading)}>
              {loading ? <span style={spinner} /> : null}
              {loading ? "Signing in…" : "Sign in"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 28, fontSize: 13, color: "#6B7280" }}>
            No account?{" "}
            <Link href="/register" style={linkStyle}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <AuthProvider>
      <LoginForm />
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
  width: 42,
  height: 42,
  borderRadius: 12,
  backgroundColor: "rgba(255,255,255,0.15)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  backdropFilter: "blur(4px)",
};

const logoText: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 700,
  color: "#fff",
  letterSpacing: "-0.02em",
};

const leftQuote: React.CSSProperties = {
  fontSize: 26,
  fontWeight: 700,
  color: "#fff",
  lineHeight: 1.35,
  letterSpacing: "-0.02em",
};

const leftSub: React.CSSProperties = {
  marginTop: 12,
  fontSize: 14,
  color: "rgba(255,255,255,0.65)",
};

const formTitle: React.CSSProperties = {
  fontSize: 26,
  fontWeight: 700,
  color: "#0D1117",
  letterSpacing: "-0.02em",
};

const formSub: React.CSSProperties = {
  marginTop: 6,
  fontSize: 14,
  color: "#6B7280",
};

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 500,
  color: "#374151",
  marginBottom: 5,
};

const inputWrap: React.CSSProperties = {
  position: "relative",
};

const inputIcon: React.CSSProperties = {
  position: "absolute",
  left: 12,
  top: "50%",
  transform: "translateY(-50%)",
  color: "#9CA3AF",
  pointerEvents: "none",
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 13px 10px 36px",
  fontSize: 14,
  borderRadius: 10,
  border: "1px solid #DDE1E7",
  backgroundColor: "#fff",
  color: "#0D1117",
  outline: "none",
  fontFamily: "inherit",
  transition: "border-color 0.15s",
};

const eyeBtn: React.CSSProperties = {
  position: "absolute",
  right: 10,
  top: "50%",
  transform: "translateY(-50%)",
  background: "none",
  border: "none",
  cursor: "pointer",
  color: "#9CA3AF",
  display: "flex",
  alignItems: "center",
  padding: 4,
};

const submitBtn = (loading: boolean): React.CSSProperties => ({
  width: "100%",
  padding: "11px",
  borderRadius: 10,
  border: "none",
  backgroundColor: "#0E7C6E",
  color: "#fff",
  fontSize: 14,
  fontWeight: 600,
  cursor: loading ? "not-allowed" : "pointer",
  opacity: loading ? 0.7 : 1,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  fontFamily: "inherit",
  transition: "opacity 0.15s",
  marginTop: 4,
});

const spinner: React.CSSProperties = {
  width: 16,
  height: 16,
  border: "2px solid rgba(255,255,255,0.3)",
  borderTopColor: "#fff",
  borderRadius: "50%",
  animation: "spin 0.7s linear infinite",
};

const linkStyle: React.CSSProperties = {
  color: "#0E7C6E",
  textDecoration: "none",
  fontSize: 13,
  fontWeight: 500,
};
