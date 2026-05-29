"use client";

import React, { useState } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import Link from "next/link";
import { Mail, Heart, ArrowLeft } from "lucide-react";
import { auth as authApi } from "@/lib/api";
import { toast } from "sonner";

function ForgotForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authApi.resetPassword(email);
      setSent(true);
    } catch {
      // Still show success to avoid email enumeration
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", backgroundColor: "#F0F2F5", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 400, backgroundColor: "#fff", borderRadius: 16, padding: "40px 36px", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 32 }}>
          <div style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: "#0E7C6E", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Heart size={18} color="#fff" />
          </div>
          <span style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.02em" }}>CareConnect</span>
        </div>

        {sent ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 52, height: 52, borderRadius: "50%", backgroundColor: "#E4F4F2", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Mail size={22} color="#0E7C6E" />
            </div>
            <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.01em" }}>Check your email</h2>
            <p style={{ marginTop: 8, fontSize: 14, color: "#6B7280", lineHeight: 1.6 }}>
              If an account exists for <strong>{email}</strong>, we sent a reset link.
            </p>
            <Link href="/login" style={{ display: "inline-flex", alignItems: "center", gap: 6, marginTop: 24, fontSize: 14, color: "#0E7C6E", textDecoration: "none", fontWeight: 500 }}>
              <ArrowLeft size={14} /> Back to sign in
            </Link>
          </div>
        ) : (
          <>
            <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>Reset password</h1>
            <p style={{ marginTop: 6, fontSize: 14, color: "#6B7280" }}>Enter your email and we'll send a reset link.</p>

            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 28 }}>
              <div style={{ position: "relative" }}>
                <Mail size={15} style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "#9CA3AF" }} />
                <input
                  type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={{ width: "100%", padding: "10px 13px 10px 36px", fontSize: 14, borderRadius: 10, border: "1px solid #DDE1E7", backgroundColor: "#fff", color: "#0D1117", outline: "none", fontFamily: "inherit" }}
                />
              </div>
              <button type="submit" disabled={loading}
                style={{ width: "100%", padding: "11px", borderRadius: 10, border: "none", backgroundColor: "#0E7C6E", color: "#fff", fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, fontFamily: "inherit" }}>
                {loading ? "Sending…" : "Send reset link"}
              </button>
            </form>

            <Link href="/login" style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 24, fontSize: 13, color: "#6B7280", textDecoration: "none" }}>
              <ArrowLeft size={13} /> Back to sign in
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function ForgotPasswordPage() {
  return (
    <AuthProvider>
      <ForgotForm />
    </AuthProvider>
  );
}
