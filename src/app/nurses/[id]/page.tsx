"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { nurses as nursesApi, reviews as reviewsApi, NurseListItem, Review } from "@/lib/api";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Spinner } from "@/components/ui/Spinner";
import { Star, MapPin, Clock, Languages, ShieldCheck, ArrowLeft, Calendar, DollarSign, MessageCircle } from "lucide-react";

export default function NurseProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [nurse, setNurse] = useState<NurseListItem | null>(null);
  const [nurseReviews, setNurseReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("cc_token");
    if (token) {
      setLoggedIn(true);
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUserRole(payload.role ?? null);
      } catch { /* ignore */ }
    }
    Promise.all([
      nursesApi.get(id),
      nursesApi.reviews(id),
    ]).then(([n, r]) => {
      setNurse(n);
      setNurseReviews(r);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", backgroundColor: "#F9FAFB" }}>
        <PublicHeader />
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Spinner size={40} />
        </div>
      </div>
    );
  }

  if (!nurse) {
    return (
      <div style={{ minHeight: "100vh", backgroundColor: "#F9FAFB" }}>
        <PublicHeader />
        <div style={{ textAlign: "center", padding: "120px 24px" }}>
          <p style={{ fontSize: 48, marginBottom: 16 }}>🔍</p>
          <h1 style={{ fontSize: 24, fontWeight: 700 }}>Nurse not found</h1>
          <Link href="/marketplace" style={{ color: "var(--primary)", textDecoration: "none", fontSize: 14, marginTop: 12, display: "inline-block" }}>
            ← Back to marketplace
          </Link>
        </div>
      </div>
    );
  }

  const isAvailable = nurse.availStatus === "available";
  const services = nurse.services ?? [];
  const avgStars = nurse.avgRating ?? 0;

  // Request CTA href
  const requestHref = loggedIn && userRole === "customer"
    ? `/customer/requests/new?nurseId=${nurse.id}&nurseProfileId=${nurse.id}`
    : `/login?redirect=/nurses/${nurse.id}`;

  return (
    <div style={{ backgroundColor: "#F9FAFB", minHeight: "100vh" }}>
      <PublicHeader />

      {/* Back link */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "88px 24px 0" }}>
        <Link href="/marketplace" style={{
          display: "inline-flex", alignItems: "center", gap: 6,
          fontSize: 13, color: "var(--text-3)", textDecoration: "none", marginBottom: 24,
        }}>
          <ArrowLeft size={14} /> Back to marketplace
        </Link>
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 24px 80px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 320px", gap: 24, alignItems: "flex-start" }}>

          {/* ── Left column ── */}
          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

            {/* Profile card */}
            <div style={{
              backgroundColor: "white", border: "1px solid var(--border)",
              borderRadius: 20, padding: "32px",
            }}>
              <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>
                <div style={{ position: "relative" }}>
                  <Avatar name={nurse.user?.name ?? "?"} size={80} />
                  <span style={{
                    position: "absolute", bottom: 3, right: 3,
                    width: 16, height: 16, borderRadius: "50%",
                    backgroundColor: isAvailable ? "#16A34A" : "#9CA3AF",
                    border: "3px solid white",
                  }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                    <h1 style={{ fontSize: 24, fontWeight: 800, letterSpacing: "-0.02em" }}>
                      {nurse.user?.name ?? "Nurse"}
                    </h1>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: 5,
                      backgroundColor: isAvailable ? "#DCFCE7" : "var(--bg)",
                      color: isAvailable ? "#16A34A" : "var(--text-3)",
                      fontSize: 11, fontWeight: 700, letterSpacing: "0.05em",
                      padding: "3px 10px", borderRadius: 999,
                    }}>
                      ● {isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 16, marginTop: 10 }}>
                    {nurse.serviceCity && (
                      <Meta icon={<MapPin size={13} />} label={nurse.serviceCity} />
                    )}
                    {nurse.yearsExperience && (
                      <Meta icon={<Clock size={13} />} label={`${nurse.yearsExperience} years experience`} />
                    )}
                    {nurse.languages && (
                      <Meta icon={<Languages size={13} />} label={nurse.languages} />
                    )}
                  </div>

                  {/* Rating */}
                  {avgStars > 0 && (
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 12 }}>
                      <div style={{ display: "flex", gap: 3 }}>
                        {[1, 2, 3, 4, 5].map(n => (
                          <Star
                            key={n} size={16}
                            fill={n <= Math.round(avgStars) ? "#F59E0B" : "none"}
                            color={n <= Math.round(avgStars) ? "#F59E0B" : "var(--border)"}
                          />
                        ))}
                      </div>
                      <span style={{ fontSize: 14, fontWeight: 700 }}>{avgStars.toFixed(1)}</span>
                      <span style={{ fontSize: 13, color: "var(--text-3)" }}>({nurse.reviewCount} reviews)</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Verified badge */}
              {nurse.verifyStatus === "approved" && (
                <div style={{
                  display: "inline-flex", alignItems: "center", gap: 6,
                  backgroundColor: "var(--primary-muted)", color: "var(--primary)",
                  padding: "6px 14px", borderRadius: 999,
                  fontSize: 12, fontWeight: 600, marginTop: 20,
                }}>
                  <ShieldCheck size={14} /> License verified by CareConnect
                </div>
              )}

              {/* Bio */}
              {nurse.bio && (
                <p style={{
                  fontSize: 14, color: "var(--text-2)", lineHeight: 1.7,
                  marginTop: 20, paddingTop: 20, borderTop: "1px solid var(--border)",
                }}>
                  {nurse.bio}
                </p>
              )}
            </div>

            {/* Services */}
            {services.length > 0 && (
              <div style={{
                backgroundColor: "white", border: "1px solid var(--border)",
                borderRadius: 16, padding: "24px 28px",
              }}>
                <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, letterSpacing: "-0.01em" }}>
                  Services offered
                </h2>
                <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
                  {services.map(service => (
                    <div key={service.id} style={{
                      display: "flex", alignItems: "flex-start", justifyContent: "space-between",
                      gap: 16, padding: "16px 18px",
                      backgroundColor: "var(--bg)", borderRadius: 12,
                    }}>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontSize: 14, fontWeight: 600, marginBottom: 4 }}>{service.title}</p>
                        {service.description && (
                          <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.5 }}>{service.description}</p>
                        )}
                        <div style={{ display: "flex", gap: 14, marginTop: 8, flexWrap: "wrap" }}>
                          {service.durationMin && (
                            <span style={{ fontSize: 12, color: "var(--text-3)", display: "flex", alignItems: "center", gap: 4 }}>
                              <Clock size={11} /> {service.durationMin} min
                            </span>
                          )}
                          {service.category && (
                            <span style={{ fontSize: 12, color: "var(--text-3)" }}>
                              {service.category.icon} {service.category.name}
                            </span>
                          )}
                        </div>
                      </div>
                      <div style={{ textAlign: "right", flexShrink: 0 }}>
                        {service.priceMode === "negotiable" ? (
                          <div>
                            {service.priceFrom && (
                              <p style={{ fontSize: 13, fontWeight: 700, color: "var(--success)" }}>
                                {service.priceFrom.toLocaleString()}–{service.priceTo?.toLocaleString() ?? "?"} TND
                              </p>
                            )}
                            <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>Negotiable</p>
                          </div>
                        ) : (
                          <p style={{ fontSize: 13, fontWeight: 700, color: "var(--success)" }}>
                            {service.priceFrom?.toLocaleString()} TND
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reviews */}
            <div style={{
              backgroundColor: "white", border: "1px solid var(--border)",
              borderRadius: 16, padding: "24px 28px",
            }}>
              <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 20, letterSpacing: "-0.01em" }}>
                Patient reviews {nurseReviews.length > 0 && `(${nurseReviews.length})`}
              </h2>

              {nurseReviews.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px 0", color: "var(--text-3)", fontSize: 14 }}>
                  No reviews yet — be the first!
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                  {nurseReviews.map(review => (
                    <div key={review.id} style={{
                      paddingBottom: 20, borderBottom: "1px solid var(--border)",
                    }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <Avatar name={review.reviewer?.name ?? "?"} size={34} />
                          <div>
                            <p style={{ fontSize: 13, fontWeight: 600 }}>{review.reviewer?.name ?? "Patient"}</p>
                            <p style={{ fontSize: 11, color: "var(--text-3)" }}>
                              {new Date(review.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                            </p>
                          </div>
                        </div>
                        <div style={{ display: "flex", gap: 2 }}>
                          {[1, 2, 3, 4, 5].map(n => (
                            <Star key={n} size={13} fill={n <= review.rating ? "#F59E0B" : "none"} color={n <= review.rating ? "#F59E0B" : "var(--border)"} />
                          ))}
                        </div>
                      </div>
                      {review.comment && (
                        <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.6, paddingLeft: 44 }}>
                          "{review.comment}"
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ── Right column — sticky CTA ── */}
          <div style={{ position: "sticky", top: 88 }}>
            <div style={{
              backgroundColor: "white", border: "1px solid var(--border)",
              borderRadius: 20, padding: "28px",
              boxShadow: "0 4px 24px rgba(0,0,0,0.07)",
            }}>
              <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 4 }}>Starting from</p>
              {(() => {
                const minPrice = services.reduce((mn, s) => s.priceFrom && s.priceFrom < mn ? s.priceFrom : mn, Infinity);
                return minPrice < Infinity ? (
                  <p style={{ fontSize: 26, fontWeight: 800, color: "var(--success)", letterSpacing: "-0.02em", marginBottom: 20 }}>
                    {minPrice.toLocaleString()} <span style={{ fontSize: 14, fontWeight: 600 }}>DZD</span>
                  </p>
                ) : (
                  <p style={{ fontSize: 18, fontWeight: 700, color: "var(--primary)", marginBottom: 20 }}>
                    Price negotiable
                  </p>
                );
              })()}

              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <Link href={requestHref} style={{
                  display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                  backgroundColor: isAvailable ? "var(--primary)" : "var(--border)",
                  color: isAvailable ? "white" : "var(--text-3)",
                  padding: "13px 20px", borderRadius: 12,
                  fontSize: 14, fontWeight: 700, textDecoration: "none",
                  cursor: isAvailable ? "pointer" : "not-allowed",
                  pointerEvents: isAvailable ? "auto" : "none",
                }}>
                  <Calendar size={16} />
                  {isAvailable ? "Request care" : "Currently unavailable"}
                </Link>

                {loggedIn && userRole === "customer" && (
                  <Link href={`/customer/messages`} style={{
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                    backgroundColor: "var(--bg)", color: "var(--text)",
                    border: "1px solid var(--border)",
                    padding: "11px 20px", borderRadius: 12,
                    fontSize: 14, fontWeight: 600, textDecoration: "none",
                  }}>
                    <MessageCircle size={15} /> Message
                  </Link>
                )}
              </div>

              <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--border)", display: "flex", flexDirection: "column", gap: 10 }}>
                <InfoRow icon={<ShieldCheck size={14} />} label="License verified" />
                <InfoRow icon={<Star size={14} />} label={avgStars > 0 ? `${avgStars.toFixed(1)} star rating` : "No ratings yet"} />
                <InfoRow icon={<Clock size={14} />} label={nurse.yearsExperience ? `${nurse.yearsExperience} yrs experience` : "Experienced"} />
                <InfoRow icon={<DollarSign size={14} />} label="Price negotiated via chat" />
              </div>

              {!loggedIn && (
                <p style={{ fontSize: 12, color: "var(--text-3)", textAlign: "center", marginTop: 16, lineHeight: 1.5 }}>
                  <Link href="/login" style={{ color: "var(--primary)", fontWeight: 600 }}>Sign in</Link> or{" "}
                  <Link href="/register" style={{ color: "var(--primary)", fontWeight: 600 }}>create an account</Link>{" "}
                  to book this nurse.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Meta({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 13, color: "var(--text-3)" }}>
      {icon} {label}
    </span>
  );
}

function InfoRow({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "var(--text-2)" }}>
      <span style={{ color: "var(--primary)" }}>{icon}</span>
      {label}
    </div>
  );
}
