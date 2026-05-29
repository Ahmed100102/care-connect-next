import React from "react";
import { initials } from "@/lib/utils";

interface AvatarProps {
  name?: string | null;
  size?: number;
  color?: string;
  src?: string;
}

const COLORS = [
  "#0E7C6E", "#CF7B28", "#6D28D9", "#DB2777", "#0891B2", "#059669", "#D97706",
];

function colorFor(name?: string | null): string {
  if (!name) return COLORS[0];
  const idx = name.charCodeAt(0) % COLORS.length;
  return COLORS[idx];
}

export function Avatar({ name, size = 36, color, src }: AvatarProps) {
  const bg = color ?? colorFor(name);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        backgroundColor: src ? "transparent" : bg,
        flexShrink: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: Math.round(size * 0.38),
        fontWeight: 600,
        color: "#fff",
        overflow: "hidden",
        letterSpacing: "-0.01em",
      }}
    >
      {src ? (
        <img src={src} alt={name ?? ""} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (
        initials(name)
      )}
    </div>
  );
}
