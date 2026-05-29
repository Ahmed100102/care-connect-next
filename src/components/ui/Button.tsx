import React from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  loading?: boolean;
  children?: React.ReactNode;
}

const styles: Record<Variant, React.CSSProperties> = {
  primary: {
    backgroundColor: "var(--primary)",
    color: "#fff",
    border: "1px solid var(--primary)",
  },
  secondary: {
    backgroundColor: "var(--primary-muted)",
    color: "var(--primary)",
    border: "1px solid transparent",
  },
  ghost: {
    backgroundColor: "transparent",
    color: "var(--text-2)",
    border: "1px solid transparent",
  },
  danger: {
    backgroundColor: "var(--danger-muted)",
    color: "var(--danger)",
    border: "1px solid transparent",
  },
  outline: {
    backgroundColor: "transparent",
    color: "var(--text)",
    border: "1px solid var(--border)",
  },
};

const sizes: Record<Size, React.CSSProperties> = {
  sm: { fontSize: "12px", padding: "5px 12px", gap: "5px" },
  md: { fontSize: "14px", padding: "8px 16px", gap: "7px" },
  lg: { fontSize: "15px", padding: "11px 22px", gap: "8px" },
};

export function Button({
  variant = "primary",
  size = "md",
  icon,
  iconRight,
  loading = false,
  children,
  disabled,
  style,
  ...rest
}: ButtonProps) {
  const spinSize = size === "sm" ? 13 : size === "lg" ? 17 : 15;

  return (
    <button
      disabled={disabled || loading}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: "var(--r-md)",
        fontWeight: 500,
        fontFamily: "inherit",
        cursor: "pointer",
        transition: "opacity 0.15s, background 0.15s",
        whiteSpace: "nowrap" as const,
        ...styles[variant],
        ...sizes[size],
        opacity: disabled || loading ? 0.55 : 1,
        ...style,
      }}
      onMouseEnter={(e) => { if (!disabled && !loading) (e.currentTarget as HTMLButtonElement).style.opacity = "0.85"; }}
      onMouseLeave={(e) => { if (!disabled && !loading) (e.currentTarget as HTMLButtonElement).style.opacity = "1"; }}
      {...rest}
    >
      {loading ? (
        <span
          style={{
            width: spinSize,
            height: spinSize,
            border: "2px solid currentColor",
            borderTopColor: "transparent",
            borderRadius: "50%",
            animation: "spin 0.7s linear infinite",
          }}
        />
      ) : (
        icon && <span style={{ display: "flex", alignItems: "center" }}>{icon}</span>
      )}
      {children && <span>{children}</span>}
      {!loading && iconRight && <span style={{ display: "flex", alignItems: "center" }}>{iconRight}</span>}
    </button>
  );
}
