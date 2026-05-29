"use client";

import React, { useEffect, useRef, useState } from "react";

interface ServiceArea {
  type: "circle" | "polygon";
  center?: [number, number];
  radius?: number;
  coordinates?: [number, number][];
}

interface Props {
  value?: ServiceArea | null;
  onChange?: (area: ServiceArea) => void;
  readOnly?: boolean;
}

const TUNISIA_CITIES: { name: string; center: [number, number] }[] = [
  { name: "Tunis",      center: [36.8065, 10.1815] },
  { name: "Sfax",       center: [34.7406, 10.7603] },
  { name: "Sousse",     center: [35.8254, 10.6360] },
  { name: "Kairouan",   center: [35.6781, 10.0963] },
  { name: "Bizerte",    center: [37.2744,  9.8739] },
  { name: "Gabès",      center: [33.8836, 10.0982] },
  { name: "Ariana",     center: [36.8625, 10.1956] },
  { name: "Monastir",   center: [35.7779, 10.8262] },
  { name: "Nabeul",     center: [36.4561, 10.7376] },
  { name: "Ben Arous",  center: [36.7533, 10.2281] },
  { name: "Médenine",   center: [33.3544, 10.5056] },
  { name: "Gafsa",      center: [34.4250,  8.7842] },
];

export default function ServiceAreaMap({ value, onChange, readOnly = false }: Props) {
  const mapRef         = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<unknown>(null);
  const circleRef      = useRef<unknown>(null);
  const [mounted, setMounted] = useState(false);
  const [selectedCity, setSelectedCity] = useState("");

  useEffect(() => { setMounted(true); }, []);

  // Jump-to-city function stored in ref so it can be called after map init
  const jumpToCityRef = useRef<((lat: number, lng: number) => void) | null>(null);

  useEffect(() => {
    if (!mounted || !mapRef.current || mapInstanceRef.current) return;

    import("leaflet").then(L => {
      // Fix default icon paths
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl:       "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl:     "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });

      const defaultCenter: [number, number] = value?.center ?? [36.8065, 10.1815]; // Tunis
      const map = L.map(mapRef.current!).setView(defaultCenter, 11);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
      }).addTo(map);

      const drawCircle = (center: [number, number], radius: number) => {
        if (circleRef.current) {
          (circleRef.current as ReturnType<typeof L.circle>).remove();
        }
        const circle = L.circle(center, {
          radius,
          color: "#0E7C6E",
          fillColor: "#0E7C6E",
          fillOpacity: 0.15,
          weight: 2,
        }).addTo(map);
        circleRef.current = circle;
      };

      if (value?.center && value.radius) {
        drawCircle(value.center, value.radius);
        map.setView(value.center, 11);
      }

      // Expose jump-to-city
      jumpToCityRef.current = (lat: number, lng: number) => {
        map.setView([lat, lng], 11);
        if (!readOnly) {
          const center: [number, number] = [lat, lng];
          const radius = value?.radius ?? 10000;
          drawCircle(center, radius);
          onChange?.({ type: "circle", center, radius });
        }
      };

      if (!readOnly) {
        map.on("click", (e: { latlng: { lat: number; lng: number } }) => {
          const center: [number, number] = [e.latlng.lat, e.latlng.lng];
          const radius = value?.radius ?? 10000;
          drawCircle(center, radius);
          onChange?.({ type: "circle", center, radius });
        });
      }

      mapInstanceRef.current = map;
    });

    return () => {
      if (mapInstanceRef.current) {
        (mapInstanceRef.current as { remove: () => void }).remove();
        mapInstanceRef.current = null;
        jumpToCityRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const handleCitySelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const name = e.target.value;
    setSelectedCity(name);
    if (!name) return;
    const city = TUNISIA_CITIES.find(c => c.name === name);
    if (city && jumpToCityRef.current) {
      jumpToCityRef.current(city.center[0], city.center[1]);
    }
  };

  if (!mounted) {
    return (
      <div style={{ width: "100%", height: 400, backgroundColor: "var(--bg)", borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ fontSize: 13, color: "var(--text-3)" }}>Loading map…</p>
      </div>
    );
  }

  return (
    <>
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />

      {/* City shortcut selector */}
      {!readOnly && (
        <div style={{ marginBottom: 10, display: "flex", alignItems: "center", gap: 10 }}>
          <label style={{ fontSize: 13, fontWeight: 500, color: "var(--text-2)", whiteSpace: "nowrap" }}>
            Jump to city:
          </label>
          <select
            value={selectedCity}
            onChange={handleCitySelect}
            style={{
              padding: "6px 10px", borderRadius: 8,
              border: "1px solid var(--border)", fontSize: 13,
              backgroundColor: "var(--surface)", color: "var(--text)",
              outline: "none", flex: 1,
            }}
          >
            <option value="">— Select a city —</option>
            {TUNISIA_CITIES.map(c => (
              <option key={c.name} value={c.name}>{c.name}</option>
            ))}
          </select>
          <span style={{ fontSize: 12, color: "var(--text-3)", whiteSpace: "nowrap" }}>
            or click on map
          </span>
        </div>
      )}

      <div
        ref={mapRef}
        style={{ width: "100%", height: 380, borderRadius: 10, overflow: "hidden", border: "1px solid var(--border)" }}
      />
    </>
  );
}
