import React from "react";

interface SpinnerProps {
  size?: number;
  color?: string;
}

export function Spinner({ size = 20, color = "var(--primary)" }: SpinnerProps) {
  return (
    <div
      style={{
        width: size,
        height: size,
        border: `2px solid color-mix(in srgb, ${color} 20%, transparent)`,
        borderTopColor: color,
        borderRadius: "50%",
        animation: "spin 0.7s linear infinite",
        flexShrink: 0,
      }}
    />
  );
}

export function PageLoader() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "60vh" }}>
      <Spinner size={32} />
    </div>
  );
}

export function Skeleton({ height = 20, radius = 8, width }: { height?: number; radius?: number; width?: string | number }) {
  return (
    <div
      style={{
        height,
        width: width ?? "100%",
        borderRadius: radius,
        backgroundColor: "var(--border)",
        animation: "pulse-soft 1.5s ease infinite",
      }}
    />
  );
}
