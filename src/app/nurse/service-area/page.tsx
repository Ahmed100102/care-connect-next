"use client";

import React, { useEffect, useState, Suspense } from "react";
import { nurses as nurseApi, NurseProfile } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { PageLoader } from "@/components/ui/Spinner";
import { toast } from "sonner";
import { Save, MapPin, Info } from "lucide-react";
import dynamic from "next/dynamic";

const ServiceAreaMap = dynamic(() => import("@/components/nurse/ServiceAreaMap"), { ssr: false });

interface ServiceArea {
  type: "circle" | "polygon";
  center?: [number, number];
  radius?: number;
}

export default function NurseServiceAreaPage() {
  const [profile, setProfile] = useState<NurseProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [area, setArea] = useState<ServiceArea | null>(null);
  const [radius, setRadius] = useState(10000);

  useEffect(() => {
    nurseApi.myProfile().then(p => {
      setProfile(p);
      if (p.serviceAreaJson) {
        try {
          const parsed = JSON.parse(p.serviceAreaJson);
          setArea(parsed);
          if (parsed.radius) setRadius(parsed.radius);
        } catch {}
      }
    }).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!area?.center) { toast.error("Click on the map to set your service center first"); return; }
    const updated = { ...area, radius };
    setSaving(true);
    try {
      await nurseApi.updateProfile({ serviceAreaJson: JSON.stringify(updated) });
      toast.success("Service area saved");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageLoader />;

  return (
    <div style={{ maxWidth: 700, margin: "0 auto" }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, letterSpacing: "-0.01em", marginBottom: 8 }}>Service Area</h2>
      <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 20 }}>
        Define where you are willing to travel. Click on the map to set your base, then adjust the radius below.
      </p>

      <div style={{ backgroundColor: "var(--surface)", border: "1px solid var(--border)", borderRadius: 12, padding: "16px 18px", marginBottom: 16, display: "flex", alignItems: "flex-start", gap: 10 }}>
        <Info size={15} color="var(--primary)" style={{ marginTop: 1, flexShrink: 0 }} />
        <p style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.6 }}>
          Click anywhere on the map to set your service center point. The radius below controls how far you are willing to travel from that point.
          Customers outside your area won&apos;t see your profile in their searches.
        </p>
      </div>

      <Suspense fallback={<PageLoader />}>
        <ServiceAreaMap
          value={area ? { ...area, radius } : null}
          onChange={a => setArea(a)}
        />
      </Suspense>

      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ flex: 1 }}>
          <label style={{ fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>
            Service radius: <strong>{(radius / 1000).toFixed(0)} km</strong>
          </label>
          <input
            type="range" min={1000} max={100000} step={1000}
            value={radius}
            onChange={e => setRadius(parseInt(e.target.value))}
            style={{ width: "100%", accentColor: "var(--primary)" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-3)", marginTop: 2 }}>
            <span>1 km</span>
            <span>100 km</span>
          </div>
        </div>

        <Button onClick={save} loading={saving} icon={<Save size={14} />} style={{ flexShrink: 0 }}>
          Save area
        </Button>
      </div>

      {area?.center && (
        <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "var(--text-3)" }}>
          <MapPin size={13} />
          Center: {area.center[0].toFixed(4)}, {area.center[1].toFixed(4)} — Radius: {(radius / 1000).toFixed(0)} km
        </div>
      )}
    </div>
  );
}
