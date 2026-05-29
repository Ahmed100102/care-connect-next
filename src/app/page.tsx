"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { categories as catApi, nurses as nursesApi, Category, NurseListItem } from "@/lib/api";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Avatar } from "@/components/ui/Avatar";
import {
  Heart, ShieldCheck, Star, ArrowRight,
  ClipboardList, MessageCircle, CheckCircle2,
  MapPin, Clock, Stethoscope,
} from "lucide-react";

export default function LandingPage() {
  const router = useRouter();
  const [cats, setCats] = useState<Category[]>([]);
  const [nurses, setNurses] = useState<NurseListItem[]>([]);

  // Redirect authenticated users to their dashboard
  useEffect(() => {
    const token = localStorage.getItem("cc_token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.exp && payload.exp * 1000 > Date.now()) {
          router.replace(`/${payload.role}/dashboard`);
          return;
        }
      } catch { /* ignore bad tokens */ }
    }
    // Fetch public data
    catApi.list().then(setCats).catch(() => {});
    nursesApi.list({ page_size: 4, verified: true }).then(r => setNurses(r.data)).catch(() => {});
  }, [router]);

  return (
    <div style={{ backgroundColor: "#fff", minHeight: "100vh" }}>
      <PublicHeader />

      {/* ── Hero ────────────────────────────────────────────────────────── */}
      <section style={{
        background: "linear-gradient(145deg, #062f2a 0%, #0E7C6E 55%, #1a9e8d 100%)",
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "120px 24px 80px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* Background decoration */}
        <div style={{
          position: "absolute", inset: 0,
          backgroundImage: "radial-gradient(circle at 20% 50%, rgba(255,255,255,0.05) 0%, transparent 60%), radial-gradient(circle at 80% 20%, rgba(255,255,255,0.04) 0%, transparent 50%)",
          pointerEvents: "none",
        }} />
        <div style={{
          position: "absolute",
          width: 600, height: 600,
          borderRadius: "50%",
          background: "rgba(255,255,255,0.03)",
          top: -200, right: -100,
          pointerEvents: "none",
        }} />

        {/* Pill badge */}
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 7,
          backgroundColor: "rgba(255,255,255,0.12)",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 999, padding: "6px 16px", marginBottom: 32,
        }}>
          <ShieldCheck size={13} color="rgba(255,255,255,0.9)" />
          <span style={{ fontSize: 12, color: "rgba(255,255,255,0.9)", fontWeight: 500, letterSpacing: "0.04em" }}>
            Tunisia's #1 verified home nursing platform
          </span>
        </div>

        <h1 style={{
          fontSize: "clamp(36px, 6vw, 68px)",
          fontWeight: 900,
          color: "white",
          letterSpacing: "-0.03em",
          lineHeight: 1.05,
          maxWidth: 820,
          marginBottom: 24,
        }}>
          Professional care,
          <br />
          <span style={{ color: "rgba(255,255,255,0.65)" }}>delivered to your door.</span>
        </h1>

        <p style={{
          fontSize: "clamp(15px, 2vw, 19px)",
          color: "rgba(255,255,255,0.75)",
          maxWidth: 560,
          lineHeight: 1.65,
          marginBottom: 44,
        }}>
          Connect with verified, independent nurses across Tunisia.
          Browse by specialty, chat directly, and get care at home — on your schedule.
        </p>

        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/marketplace" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            backgroundColor: "white", color: "var(--primary)",
            padding: "14px 28px", borderRadius: 12,
            fontSize: 15, fontWeight: 700,
            textDecoration: "none",
            boxShadow: "0 4px 20px rgba(0,0,0,0.2)",
            transition: "transform 0.15s, box-shadow 0.15s",
          }}>
            <Stethoscope size={18} /> Browse nurses
          </Link>
          <Link href="/register" style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            backgroundColor: "rgba(255,255,255,0.15)",
            border: "1.5px solid rgba(255,255,255,0.35)",
            color: "white",
            padding: "14px 28px", borderRadius: 12,
            fontSize: 15, fontWeight: 600,
            textDecoration: "none",
            backdropFilter: "blur(8px)",
          }}>
            Join as a nurse <ArrowRight size={16} />
          </Link>
        </div>

        {/* Stats strip */}
        <div style={{
          display: "flex", gap: 48, marginTop: 72,
          flexWrap: "wrap", justifyContent: "center",
        }}>
          {[
            { n: "200+", label: "Verified nurses" },
            { n: "1,200+", label: "Patients helped" },
            { n: "4.9★", label: "Average rating" },
            { n: "8", label: "Care specialties" },
          ].map(s => (
            <div key={s.label} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 800, color: "white", letterSpacing: "-0.02em" }}>{s.n}</div>
              <div style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", marginTop: 3, letterSpacing: "0.03em" }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ─────────────────────────────────────────────────── */}
      <section id="how-it-works" style={{ backgroundColor: "#FAFBFC", padding: "96px 24px" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: 64 }}>
            <p style={{ fontSize: 12, fontWeight: 700, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>
              Simple process
            </p>
            <h2 style={{ fontSize: "clamp(28px, 4vw, 42px)", fontWeight: 800, letterSpacing: "-0.025em", color: "var(--text)" }}>
              How CareConnect works
            </h2>
            <p style={{ fontSize: 16, color: "var(--text-2)", marginTop: 14, maxWidth: 480, margin: "14px auto 0" }}>
              From request to recovery, we make home nursing simple and transparent.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 24 }}>
            {[
              {
                n: "01", icon: <ClipboardList size={26} />, title: "Post your care request",
                desc: "Describe what you need — wound care, medication, elderly care, and more. Set your location and preferred date.",
              },
              {
                n: "02", icon: <MessageCircle size={26} />, title: "Nurses respond & negotiate",
                desc: "Verified nurses in your area see your request and respond. Chat directly and agree on pricing — no hidden fees.",
              },
              {
                n: "03", icon: <CheckCircle2 size={26} />, title: "Confirm & receive care",
                desc: "Accept your chosen nurse and they come to you. Rate and review after the visit to help others.",
              },
            ].map(step => (
              <div key={step.n} style={{
                backgroundColor: "white",
                border: "1px solid var(--border)",
                borderRadius: 16,
                padding: "32px 28px",
                position: "relative",
                overflow: "hidden",
              }}>
                <div style={{
                  position: "absolute", top: 20, right: 24,
                  fontSize: 52, fontWeight: 900,
                  color: "var(--bg)",
                  lineHeight: 1, letterSpacing: "-0.04em",
                  userSelect: "none",
                }}>
                  {step.n}
                </div>
                <div style={{
                  width: 52, height: 52, borderRadius: 14,
                  backgroundColor: "var(--primary-muted)",
                  color: "var(--primary)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  marginBottom: 20,
                }}>
                  {step.icon}
                </div>
                <h3 style={{ fontSize: 17, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: 10 }}>{step.title}</h3>
                <p style={{ fontSize: 14, color: "var(--text-2)", lineHeight: 1.65 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Service categories ─────────────────────────────────────────────── */}
      {cats.length > 0 && (
        <section style={{ backgroundColor: "white", padding: "96px 24px" }}>
          <div style={{ maxWidth: 960, margin: "0 auto" }}>
            <div style={{ textAlign: "center", marginBottom: 56 }}>
              <p style={{ fontSize: 12, fontWeight: 700, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>
                What we cover
              </p>
              <h2 style={{ fontSize: "clamp(26px, 4vw, 40px)", fontWeight: 800, letterSpacing: "-0.025em" }}>
                Care for every need
              </h2>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
              {cats.map(cat => (
                <Link
                  key={cat.id}
                  href={`/marketplace?category=${cat.id}`}
                  style={{
                    display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "center",
                    gap: 12, padding: "28px 16px",
                    backgroundColor: "var(--bg)", borderRadius: 14,
                    border: "1.5px solid transparent",
                    textDecoration: "none",
                    transition: "border-color 0.15s, background-color 0.15s, transform 0.15s",
                    cursor: "pointer",
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = "var(--primary)";
                    (e.currentTarget as HTMLElement).style.backgroundColor = "var(--primary-muted)";
                    (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLElement).style.borderColor = "transparent";
                    (e.currentTarget as HTMLElement).style.backgroundColor = "var(--bg)";
                    (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
                  }}
                >
                  <span style={{ fontSize: 32 }}>{cat.icon ?? "🏥"}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)", textAlign: "center" }}>{cat.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Featured nurses ─────────────────────────────────────────────── */}
      {nurses.length > 0 && (
        <section style={{ backgroundColor: "#FAFBFC", padding: "96px 24px" }}>
          <div style={{ maxWidth: 960, margin: "0 auto" }}>
            <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 48, flexWrap: "wrap", gap: 16 }}>
              <div>
                <p style={{ fontSize: 12, fontWeight: 700, color: "var(--primary)", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>
                  Top rated
                </p>
                <h2 style={{ fontSize: "clamp(26px, 4vw, 40px)", fontWeight: 800, letterSpacing: "-0.025em" }}>
                  Meet our nurses
                </h2>
              </div>
              <Link href="/marketplace" style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                fontSize: 14, fontWeight: 600, color: "var(--primary)",
                textDecoration: "none",
              }}>
                View all nurses <ArrowRight size={15} />
              </Link>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 20 }}>
              {nurses.map(nurse => (
                <NurseCard key={nurse.id} nurse={nurse} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Trust section ─────────────────────────────────────────────────── */}
      <section style={{
        background: "linear-gradient(135deg, #062f2a 0%, #0E7C6E 100%)",
        padding: "80px 24px",
        textAlign: "center",
      }}>
        <div style={{ maxWidth: 640, margin: "0 auto" }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 20, marginBottom: 36, flexWrap: "wrap" }}>
            {[
              { icon: <ShieldCheck size={18} />, label: "License verified" },
              { icon: <Star size={18} />, label: "Rated & reviewed" },
              { icon: <Heart size={18} />, label: "Independent nurses" },
            ].map(t => (
              <div key={t.label} style={{
                display: "flex", alignItems: "center", gap: 8,
                color: "rgba(255,255,255,0.85)", fontSize: 13, fontWeight: 500,
              }}>
                <span style={{ opacity: 0.8 }}>{t.icon}</span> {t.label}
              </div>
            ))}
          </div>
          <h2 style={{ fontSize: "clamp(24px, 4vw, 38px)", fontWeight: 800, color: "white", letterSpacing: "-0.025em", marginBottom: 16 }}>
            Ready to get started?
          </h2>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.7)", marginBottom: 36 }}>
            Join thousands of Tunisians who trust CareConnect for home care.
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <Link href="/register" style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              backgroundColor: "white", color: "var(--primary)",
              padding: "13px 26px", borderRadius: 11,
              fontSize: 14, fontWeight: 700, textDecoration: "none",
              boxShadow: "0 4px 20px rgba(0,0,0,0.25)",
            }}>
              Find a nurse
            </Link>
            <Link href="/register?role=nurse" style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              backgroundColor: "rgba(255,255,255,0.12)",
              border: "1.5px solid rgba(255,255,255,0.3)",
              color: "white",
              padding: "13px 26px", borderRadius: 11,
              fontSize: 14, fontWeight: 600, textDecoration: "none",
            }}>
              Join as a nurse
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        backgroundColor: "#0a0d12",
        padding: "40px 40px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: 16,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 28, height: 28, borderRadius: 7,
            backgroundColor: "var(--primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Heart size={14} color="white" fill="white" />
          </div>
          <span style={{ fontSize: 14, fontWeight: 700, color: "rgba(255,255,255,0.8)" }}>CareConnect</span>
        </div>
        <p style={{ fontSize: 12, color: "rgba(255,255,255,0.35)" }}>
          © 2026 CareConnect Tunisia. All rights reserved.
        </p>
        <div style={{ display: "flex", gap: 24 }}>
          {[
            { label: "Marketplace", href: "/marketplace" },
            { label: "Sign in", href: "/login" },
            { label: "Register", href: "/register" },
          ].map(l => (
            <Link key={l.label} href={l.href} style={{ fontSize: 12, color: "rgba(255,255,255,0.45)", textDecoration: "none" }}>
              {l.label}
            </Link>
          ))}
        </div>
      </footer>
    </div>
  );
}

function NurseCard({ nurse }: { nurse: NurseListItem }) {
  const isAvailable = nurse.availStatus === "available";
  const specialties = nurse.services?.slice(0, 2).map(s => s.title) ?? [];

  return (
    <Link href={`/nurses/${nurse.id}`} style={{ textDecoration: "none" }}>
      <div style={{
        backgroundColor: "white",
        border: "1px solid var(--border)",
        borderRadius: 16, padding: "20px",
        display: "flex", flexDirection: "column", gap: 14,
        transition: "box-shadow 0.15s, transform 0.15s",
        cursor: "pointer",
      }}
        onMouseEnter={e => {
          (e.currentTarget as HTMLElement).style.boxShadow = "0 8px 32px rgba(0,0,0,0.1)";
          (e.currentTarget as HTMLElement).style.transform = "translateY(-2px)";
        }}
        onMouseLeave={e => {
          (e.currentTarget as HTMLElement).style.boxShadow = "none";
          (e.currentTarget as HTMLElement).style.transform = "translateY(0)";
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ position: "relative", flexShrink: 0 }}>
            <Avatar name={nurse.user?.name ?? "?"} size={48} />
            <span style={{
              position: "absolute", bottom: 0, right: 0,
              width: 11, height: 11, borderRadius: "50%",
              backgroundColor: isAvailable ? "#16A34A" : "#9CA3AF",
              border: "2px solid white",
            }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 14, fontWeight: 700, color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {nurse.user?.name ?? "Nurse"}
            </p>
            <p style={{ fontSize: 12, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 4, marginTop: 2 }}>
              <MapPin size={10} /> {nurse.serviceCity ?? "Tunisia"}
            </p>
          </div>
        </div>

        {nurse.avgRating && (
          <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <Star size={13} fill="#F59E0B" color="#F59E0B" />
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)" }}>{nurse.avgRating.toFixed(1)}</span>
            <span style={{ fontSize: 12, color: "var(--text-3)" }}>({nurse.reviewCount} reviews)</span>
          </div>
        )}

        {nurse.yearsExperience && (
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "var(--text-3)" }}>
            <Clock size={11} /> {nurse.yearsExperience} yrs experience
          </div>
        )}

        {specialties.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {specialties.map(s => (
              <span key={s} style={{
                fontSize: 11, fontWeight: 500,
                backgroundColor: "var(--primary-muted)", color: "var(--primary)",
                padding: "3px 9px", borderRadius: 999,
              }}>{s}</span>
            ))}
          </div>
        )}

        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          paddingTop: 10, borderTop: "1px solid var(--border)",
        }}>
          <span style={{
            fontSize: 11, fontWeight: 600,
            color: isAvailable ? "#16A34A" : "var(--text-3)",
            textTransform: "uppercase", letterSpacing: "0.05em",
          }}>
            {isAvailable ? "● Available" : "● Unavailable"}
          </span>
          <span style={{ fontSize: 12, color: "var(--primary)", fontWeight: 600 }}>
            View →
          </span>
        </div>
      </div>
    </Link>
  );
}
