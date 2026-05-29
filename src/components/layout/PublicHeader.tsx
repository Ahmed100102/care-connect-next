"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Menu, X } from "lucide-react";

export function PublicHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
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
  }, []);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close menu on route change
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const dashboardHref = userRole ? `/${userRole}/dashboard` : "/login";

  return (
    <>
      <header style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 100,
        height: 64,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        backgroundColor: (scrolled || menuOpen) ? "rgba(255,255,255,0.97)" : "transparent",
        backdropFilter: (scrolled || menuOpen) ? "blur(12px)" : "none",
        borderBottom: (scrolled || menuOpen) ? "1px solid var(--border)" : "1px solid transparent",
        transition: "background-color 0.2s, border-color 0.2s, backdrop-filter 0.2s",
      }}>
        {/* Logo */}
        <Link href="/" style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}>
          <div style={{
            width: 34, height: 34, borderRadius: 9,
            background: "linear-gradient(135deg, #0E7C6E, #0b5e53)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px rgba(14,124,110,0.35)",
          }}>
            <Heart size={17} color="white" fill="white" />
          </div>
          <span style={{
            fontSize: 17, fontWeight: 800,
            color: (scrolled || menuOpen) ? "var(--text)" : "white",
            letterSpacing: "-0.03em",
            transition: "color 0.2s",
          }}>
            Care<span style={{ color: (scrolled || menuOpen) ? "var(--primary)" : "rgba(255,255,255,0.75)" }}>Connect</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="public-nav">
          <NavLink href="/marketplace" active={pathname === "/marketplace"} scrolled={scrolled}>
            Browse Nurses
          </NavLink>
          <NavLink href="/#how-it-works" scrolled={scrolled}>
            How it works
          </NavLink>

          <div style={{ width: 1, height: 20, backgroundColor: scrolled ? "var(--border)" : "rgba(255,255,255,0.25)", margin: "0 8px" }} />

          {loggedIn ? (
            <Link href={dashboardHref} style={{
              display: "inline-flex", alignItems: "center",
              padding: "7px 18px", borderRadius: 9,
              backgroundColor: scrolled ? "var(--primary)" : "white",
              color: scrolled ? "white" : "var(--primary)",
              fontSize: 13, fontWeight: 600,
              textDecoration: "none",
              transition: "all 0.15s",
            }}>
              Go to dashboard →
            </Link>
          ) : (
            <>
              <Link href="/login" style={{
                padding: "7px 16px", borderRadius: 9,
                color: scrolled ? "var(--text-2)" : "rgba(255,255,255,0.9)",
                fontSize: 13, fontWeight: 500,
                textDecoration: "none",
                transition: "color 0.2s",
              }}>
                Sign in
              </Link>
              <Link href="/register" style={{
                display: "inline-flex", alignItems: "center",
                padding: "7px 18px", borderRadius: 9,
                backgroundColor: scrolled ? "var(--primary)" : "white",
                color: scrolled ? "white" : "var(--primary)",
                fontSize: 13, fontWeight: 600,
                textDecoration: "none",
                boxShadow: scrolled ? "none" : "0 2px 12px rgba(0,0,0,0.15)",
                transition: "all 0.15s",
              }}>
                Get started
              </Link>
            </>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          className="public-hamburger"
          onClick={() => setMenuOpen(o => !o)}
          style={{
            background: "none", border: "none", cursor: "pointer", padding: 8, borderRadius: 8,
            color: (scrolled || menuOpen) ? "var(--text)" : "white",
          }}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Mobile menu drawer */}
      <div className={`public-mobile-menu${menuOpen ? " menu-open" : ""}`}>
        <MobileNavLink href="/marketplace" onClick={() => setMenuOpen(false)}>Browse Nurses</MobileNavLink>
        <MobileNavLink href="/#how-it-works" onClick={() => setMenuOpen(false)}>How it works</MobileNavLink>

        <div style={{ height: 1, backgroundColor: "var(--border)", margin: "8px 0" }} />

        {loggedIn ? (
          <Link href={dashboardHref} onClick={() => setMenuOpen(false)} style={{
            display: "block", padding: "12px 16px", borderRadius: 9,
            backgroundColor: "var(--primary)", color: "white",
            fontSize: 14, fontWeight: 600, textDecoration: "none", textAlign: "center",
            marginTop: 4,
          }}>
            Go to dashboard →
          </Link>
        ) : (
          <>
            <MobileNavLink href="/login" onClick={() => setMenuOpen(false)}>Sign in</MobileNavLink>
            <Link href="/register" onClick={() => setMenuOpen(false)} style={{
              display: "block", padding: "12px 16px", borderRadius: 9,
              backgroundColor: "var(--primary)", color: "white",
              fontSize: 14, fontWeight: 600, textDecoration: "none", textAlign: "center",
              marginTop: 4,
            }}>
              Get started
            </Link>
          </>
        )}
      </div>
    </>
  );
}

function NavLink({ href, children, active, scrolled }: { href: string; children: React.ReactNode; active?: boolean; scrolled: boolean }) {
  return (
    <Link href={href} style={{
      padding: "7px 14px", borderRadius: 8,
      color: active
        ? (scrolled ? "var(--primary)" : "white")
        : (scrolled ? "var(--text-2)" : "rgba(255,255,255,0.85)"),
      fontSize: 13, fontWeight: active ? 600 : 500,
      textDecoration: "none",
      backgroundColor: active ? (scrolled ? "var(--primary-muted)" : "rgba(255,255,255,0.15)") : "transparent",
      transition: "all 0.15s",
    }}>
      {children}
    </Link>
  );
}

function MobileNavLink({ href, children, onClick }: { href: string; children: React.ReactNode; onClick: () => void }) {
  return (
    <Link href={href} onClick={onClick} style={{
      display: "block", padding: "12px 16px", borderRadius: 9,
      color: "var(--text)", fontSize: 14, fontWeight: 500,
      textDecoration: "none",
    }}
      onMouseEnter={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "var(--surface2)"; }}
      onMouseLeave={e => { (e.currentTarget as HTMLElement).style.backgroundColor = "transparent"; }}
    >
      {children}
    </Link>
  );
}
