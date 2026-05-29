"use client";

import React, { useEffect, useState, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { nurses as nursesApi, categories as catApi, NurseListItem, Category } from "@/lib/api";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { Avatar } from "@/components/ui/Avatar";
import { Spinner } from "@/components/ui/Spinner";
import {
  Search, MapPin, Star, Clock,
  ArrowRight, X, Filter,
} from "lucide-react";

const CITIES = ["All cities", "Tunis", "Sfax", "Sousse", "Kairouan", "Bizerte", "Gabès", "Ariana", "Monastir", "Nabeul", "Gafsa", "Ben Arous", "Médenine"];

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div style={{ minHeight: "100vh", backgroundColor: "#F9FAFB" }}><PublicHeader /></div>}>
      <MarketplaceContent />
    </Suspense>
  );
}

function MarketplaceContent() {
  const searchParams = useSearchParams();
  const [nurses, setNurses] = useState<NurseListItem[]>([]);
  const [cats, setCats] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    q: "",
    city: "All cities",
    categoryId: searchParams.get("category") ?? "",
    availability: "all" as "all" | "available",
  });

  const PAGE_SIZE = 12;

  const load = useCallback(async (pg = 1) => {
    setLoading(true);
    try {
      const params: Record<string, string | number | boolean> = {
        page: pg, page_size: PAGE_SIZE,
      };
      if (filters.q) params.q = filters.q;
      if (filters.city && filters.city !== "All cities") params.city = filters.city;
      if (filters.categoryId) params.category_id = filters.categoryId;
      if (filters.availability === "available") params.available = true;
      const res = await nursesApi.list(params);
      setNurses(res.data);
      setTotal(res.total);
      setPage(pg);
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { catApi.list().then(setCats).catch(() => {}); }, []);
  useEffect(() => { load(1); }, [load]);

  const setFilter = <K extends keyof typeof filters>(k: K, v: typeof filters[K]) =>
    setFilters(f => ({ ...f, [k]: v }));

  const activeFiltersCount = [
    filters.city !== "All cities" ? 1 : 0,
    filters.categoryId ? 1 : 0,
    filters.availability === "available" ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  return (
    <div style={{ backgroundColor: "#F9FAFB", minHeight: "100vh" }}>
      <PublicHeader />

      {/* ── Hero bar ─────────────────────────────────────────────────────── */}
      <div style={{
        background: "linear-gradient(135deg, #062f2a 0%, #0E7C6E 100%)",
        padding: "100px 24px 48px",
      }}>
        <div style={{ maxWidth: 900, margin: "0 auto", textAlign: "center" }}>
          <h1 style={{
            fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 800,
            color: "white", letterSpacing: "-0.03em", marginBottom: 12,
          }}>
            Find your nurse
          </h1>
          <p style={{ fontSize: 16, color: "rgba(255,255,255,0.7)", marginBottom: 32 }}>
            Browse verified, independent nurses ready to provide care at home.
          </p>

          {/* Search bar */}
          <div style={{
            display: "flex", alignItems: "center",
            backgroundColor: "white", borderRadius: 14,
            padding: "4px 8px 4px 20px",
            boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
            gap: 8, maxWidth: 640, margin: "0 auto",
          }}>
            <Search size={18} color="var(--text-3)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search by name, specialty, or service…"
              value={filters.q}
              onChange={e => setFilter("q", e.target.value)}
              onKeyDown={e => e.key === "Enter" && load(1)}
              style={{
                flex: 1, border: "none", outline: "none", fontSize: 14,
                backgroundColor: "transparent", padding: "10px 0",
                color: "var(--text)",
              }}
            />
            {filters.q && (
              <button onClick={() => setFilter("q", "")} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-3)", display: "flex" }}>
                <X size={16} />
              </button>
            )}
            <button
              onClick={() => load(1)}
              style={{
                backgroundColor: "var(--primary)", color: "white",
                border: "none", borderRadius: 10,
                padding: "10px 20px", fontSize: 13, fontWeight: 600,
                cursor: "pointer", flexShrink: 0,
              }}
            >
              Search
            </button>
          </div>
        </div>
      </div>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <div className="marketplace-layout" style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 24px", display: "flex", gap: 28, alignItems: "flex-start" }}>

        {/* Mobile filter toggle button — hidden on desktop via CSS */}
        <button
          className="marketplace-filter-toggle"
          onClick={() => setFiltersOpen(o => !o)}
          style={{
            display: "none", /* shown via CSS on mobile */
            position: "fixed", bottom: 24, right: 24,
            zIndex: 90, alignItems: "center", gap: 8,
            backgroundColor: "var(--primary)", color: "white",
            border: "none", borderRadius: 999,
            padding: "12px 20px", fontSize: 14, fontWeight: 600,
            boxShadow: "0 4px 16px rgba(0,0,0,0.2)", cursor: "pointer",
          }}
        >
          <Filter size={16} />
          Filters{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ""}
        </button>

        {/* Mobile overlay for filters */}
        {filtersOpen && (
          <div
            className="sidebar-overlay"
            onClick={() => setFiltersOpen(false)}
            style={{ display: "block" }}
          />
        )}

        {/* ── Filters sidebar ── */}
        <aside className={`marketplace-filter-panel${filtersOpen ? " filter-open" : ""}`} style={{
          width: 240, flexShrink: 0,
          backgroundColor: "white",
          border: "1px solid var(--border)",
          borderRadius: 14, padding: "20px",
          position: "sticky", top: 80,
        }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text)", display: "flex", alignItems: "center", gap: 6 }}>
              <Filter size={14} /> Filters
              {activeFiltersCount > 0 && (
                <span style={{
                  backgroundColor: "var(--primary)", color: "white",
                  borderRadius: 999, padding: "1px 7px", fontSize: 11, fontWeight: 700,
                }}>
                  {activeFiltersCount}
                </span>
              )}
            </span>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              {activeFiltersCount > 0 && (
                <button
                  onClick={() => setFilters({ q: "", city: "All cities", categoryId: "", availability: "all" })}
                  style={{ background: "none", border: "none", cursor: "pointer", fontSize: 11, color: "var(--text-3)" }}
                >
                  Clear all
                </button>
              )}
              {/* Close button for mobile */}
              <button
                className="hamburger-btn"
                onClick={() => setFiltersOpen(false)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-3)", display: "flex", padding: 2 }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Availability */}
          <FilterSection title="Availability">
            {(["all", "available"] as const).map(v => (
              <label key={v} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "4px 0" }}>
                <input
                  type="radio" name="avail" value={v}
                  checked={filters.availability === v}
                  onChange={() => setFilter("availability", v)}
                />
                <span style={{ fontSize: 13, color: "var(--text-2)" }}>
                  {v === "all" ? "All nurses" : "Available now"}
                </span>
              </label>
            ))}
          </FilterSection>

          {/* City */}
          <FilterSection title="City">
            <select
              value={filters.city}
              onChange={e => setFilter("city", e.target.value)}
              style={{
                width: "100%", padding: "8px 10px", borderRadius: 8,
                border: "1px solid var(--border)", fontSize: 13,
                backgroundColor: "var(--bg)", color: "var(--text)",
                outline: "none",
              }}
            >
              {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </FilterSection>

          {/* Category */}
          <FilterSection title="Specialty" last>
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "4px 0" }}>
                <input type="radio" name="cat" value="" checked={!filters.categoryId} onChange={() => setFilter("categoryId", "")} />
                <span style={{ fontSize: 13, color: "var(--text-2)" }}>All specialties</span>
              </label>
              {cats.map(cat => (
                <label key={cat.id} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", padding: "4px 0" }}>
                  <input type="radio" name="cat" value={cat.id} checked={filters.categoryId === cat.id} onChange={() => setFilter("categoryId", cat.id)} />
                  <span style={{ fontSize: 13, color: "var(--text-2)" }}>{cat.icon} {cat.name}</span>
                </label>
              ))}
            </div>
          </FilterSection>
        </aside>

        {/* ── Nurse grid ── */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <p style={{ fontSize: 13, color: "var(--text-3)" }}>
              {loading ? "Searching…" : `${total} nurse${total !== 1 ? "s" : ""} found`}
            </p>
          </div>

          {loading ? (
            <div style={{ display: "flex", justifyContent: "center", padding: "60px 0" }}>
              <Spinner size={32} />
            </div>
          ) : nurses.length === 0 ? (
            <div style={{
              textAlign: "center", padding: "80px 24px",
              backgroundColor: "white", borderRadius: 16,
              border: "1px solid var(--border)",
            }}>
              <p style={{ fontSize: 36, marginBottom: 12 }}>🔍</p>
              <p style={{ fontSize: 16, fontWeight: 600, marginBottom: 6 }}>No nurses found</p>
              <p style={{ fontSize: 14, color: "var(--text-3)" }}>Try adjusting your filters or search terms.</p>
            </div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
              {nurses.map(nurse => (
                <NurseCard key={nurse.id} nurse={nurse} cats={cats} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && total > PAGE_SIZE && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 8, marginTop: 40 }}>
              <PageBtn disabled={page === 1} onClick={() => load(page - 1)}>← Prev</PageBtn>
              <span style={{ fontSize: 13, color: "var(--text-3)", padding: "0 12px" }}>
                Page {page} of {Math.ceil(total / PAGE_SIZE)}
              </span>
              <PageBtn disabled={page >= Math.ceil(total / PAGE_SIZE)} onClick={() => load(page + 1)}>Next →</PageBtn>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterSection({ title, children, last }: { title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div style={{ marginBottom: last ? 0 : 24, paddingBottom: last ? 0 : 24, borderBottom: last ? "none" : "1px solid var(--border)" }}>
      <p style={{ fontSize: 11, fontWeight: 700, color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 12 }}>
        {title}
      </p>
      {children}
    </div>
  );
}

function PageBtn({ children, disabled, onClick }: { children: React.ReactNode; disabled: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "8px 18px", borderRadius: 9,
        border: "1px solid var(--border)",
        backgroundColor: disabled ? "var(--bg)" : "white",
        color: disabled ? "var(--text-3)" : "var(--text)",
        fontSize: 13, fontWeight: 500, cursor: disabled ? "not-allowed" : "pointer",
      }}
    >
      {children}
    </button>
  );
}

function NurseCard({ nurse, cats }: { nurse: NurseListItem; cats: Category[] }) {
  const isAvailable = nurse.availStatus === "available";
  const services = nurse.services ?? [];
  const priceFrom = services.reduce((mn, s) => s.priceFrom && s.priceFrom < mn ? s.priceFrom : mn, Infinity);

  return (
    <Link href={`/nurses/${nurse.id}`} style={{ textDecoration: "none" }}>
      <div
        style={{
          backgroundColor: "white", border: "1px solid var(--border)",
          borderRadius: 16, padding: "22px",
          display: "flex", flexDirection: "column", gap: 16,
          transition: "box-shadow 0.15s, transform 0.15s",
          height: "100%",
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
        {/* Header */}
        <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
          <div style={{ position: "relative", flexShrink: 0 }}>
            <Avatar name={nurse.user?.name ?? "?"} size={52} />
            <span style={{
              position: "absolute", bottom: 1, right: 1,
              width: 12, height: 12, borderRadius: "50%",
              backgroundColor: isAvailable ? "#16A34A" : "#9CA3AF",
              border: "2px solid white",
            }} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <p style={{ fontSize: 15, fontWeight: 700, color: "var(--text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {nurse.user?.name ?? "Nurse"}
            </p>
            <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 3 }}>
              <MapPin size={11} color="var(--text-3)" />
              <span style={{ fontSize: 12, color: "var(--text-3)" }}>{nurse.serviceCity ?? "Tunisia"}</span>
            </div>
            {nurse.avgRating ? (
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 5 }}>
                <Star size={12} fill="#F59E0B" color="#F59E0B" />
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text)" }}>{nurse.avgRating.toFixed(1)}</span>
                <span style={{ fontSize: 11, color: "var(--text-3)" }}>· {nurse.reviewCount} reviews</span>
              </div>
            ) : (
              <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 5 }}>No reviews yet</p>
            )}
          </div>
        </div>

        {/* Bio */}
        {nurse.bio && (
          <p style={{
            fontSize: 12, color: "var(--text-2)", lineHeight: 1.6,
            display: "-webkit-box", WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {nurse.bio}
          </p>
        )}

        {/* Services tags */}
        {services.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {services.slice(0, 3).map(s => (
              <span key={s.id} style={{
                fontSize: 11, fontWeight: 500,
                backgroundColor: "var(--primary-muted)", color: "var(--primary)",
                padding: "3px 10px", borderRadius: 999,
              }}>
                {s.title}
              </span>
            ))}
          </div>
        )}

        {/* Footer */}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          paddingTop: 12, borderTop: "1px solid var(--border)", marginTop: "auto",
        }}>
          <div>
            {priceFrom < Infinity && (
              <p style={{ fontSize: 12, color: "var(--text-3)" }}>
                From <span style={{ fontWeight: 700, color: "var(--success)", fontSize: 13 }}>{priceFrom.toLocaleString()} TND</span>
              </p>
            )}
            <div style={{ display: "flex", alignItems: "center", gap: 5, marginTop: 2 }}>
              <Clock size={11} color="var(--text-3)" />
              <span style={{ fontSize: 11, color: "var(--text-3)" }}>
                {nurse.yearsExperience ? `${nurse.yearsExperience} yrs exp` : "Experienced"}
              </span>
            </div>
          </div>
          <div style={{
            display: "flex", alignItems: "center", gap: 5,
            fontSize: 12, fontWeight: 600, color: "var(--primary)",
          }}>
            View profile <ArrowRight size={13} />
          </div>
        </div>
      </div>
    </Link>
  );
}
