import React from "react";
import { statusColor } from "@/lib/utils";

interface BadgeProps {
  status: string;
  label?: string;
  dot?: boolean;
  size?: "sm" | "md";
}

export function Badge({ status, label, dot = true, size = "md" }: BadgeProps) {
  const c = statusColor(status);
  const text = label ?? status.replace("_", " ");
  const px = size === "sm" ? "6px 10px" : "5px 12px";
  const fs = size === "sm" ? "11px" : "12px";

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "5px",
        padding: px,
        borderRadius: "99px",
        fontSize: fs,
        fontWeight: 500,
        backgroundColor: c.bg,
        color: c.text,
        whiteSpace: "nowrap" as const,
        textTransform: "capitalize" as const,
      }}
    >
      {dot && (
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            backgroundColor: c.dot,
            flexShrink: 0,
          }}
        />
      )}
      {text}
    </span>
  );
}
