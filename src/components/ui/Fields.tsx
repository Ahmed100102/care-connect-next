import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  hint?: string;
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  hint?: string;
  options?: SelectOption[];
  children?: React.ReactNode;
}

const fieldBase: React.CSSProperties = {
  width: "100%",
  padding: "9px 13px",
  fontSize: "14px",
  borderRadius: "var(--r-md)",
  border: "1px solid var(--border)",
  backgroundColor: "var(--surface)",
  color: "var(--text)",
  outline: "none",
  transition: "border-color 0.15s",
  fontFamily: "inherit",
  boxSizing: "border-box",
};

function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label style={{ display: "block", fontSize: "13px", fontWeight: 500, color: "var(--text-2)", marginBottom: "5px" }}>
      {children}
    </label>
  );
}

function FieldHint({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: "12px", color: "var(--text-3)", marginTop: "4px" }}>{children}</p>
  );
}

function FieldError({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: "12px", color: "var(--danger)", marginTop: "4px" }}>{children}</p>
  );
}

export function Input({ label, error, icon, hint, style, ...rest }: InputProps) {
  const hasIcon = !!icon;
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <div style={{ position: "relative" }}>
        {hasIcon && (
          <span style={{
            position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)",
            color: "var(--text-3)", pointerEvents: "none", display: "flex", alignItems: "center",
          }}>
            {icon}
          </span>
        )}
        <input
          style={{
            ...fieldBase,
            paddingLeft: hasIcon ? "34px" : "13px",
            borderColor: error ? "var(--danger)" : undefined,
            ...style,
          }}
          onFocus={(e) => { e.currentTarget.style.borderColor = error ? "var(--danger)" : "var(--primary)"; }}
          onBlur={(e) => { e.currentTarget.style.borderColor = error ? "var(--danger)" : "var(--border)"; }}
          {...rest}
        />
      </div>
      {error && <FieldError>{error}</FieldError>}
      {hint && !error && <FieldHint>{hint}</FieldHint>}
    </div>
  );
}

export function Textarea({ label, error, hint, style, ...rest }: TextareaProps) {
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <textarea
        style={{
          ...fieldBase,
          resize: "vertical",
          minHeight: "90px",
          borderColor: error ? "var(--danger)" : undefined,
          ...style,
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = error ? "var(--danger)" : "var(--primary)"; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = error ? "var(--danger)" : "var(--border)"; }}
        {...rest}
      />
      {error && <FieldError>{error}</FieldError>}
      {hint && !error && <FieldHint>{hint}</FieldHint>}
    </div>
  );
}

export function Select({ label, error, hint, options, children, style, ...rest }: SelectProps) {
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <select
        style={{
          ...fieldBase,
          cursor: "pointer",
          borderColor: error ? "var(--danger)" : undefined,
          ...style,
        }}
        onFocus={(e) => { e.currentTarget.style.borderColor = error ? "var(--danger)" : "var(--primary)"; }}
        onBlur={(e) => { e.currentTarget.style.borderColor = error ? "var(--danger)" : "var(--border)"; }}
        {...rest}
      >
        {options
          ? options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)
          : children}
      </select>
      {error && <FieldError>{error}</FieldError>}
      {hint && !error && <FieldHint>{hint}</FieldHint>}
    </div>
  );
}
