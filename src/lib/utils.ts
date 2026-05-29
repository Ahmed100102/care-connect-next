export function timeAgo(date: string): string {
  const now = Date.now();
  const d = new Date(date).getTime();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
  return formatDate(date);
}

export function formatDate(date?: string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(date?: string | null): string {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function initials(name?: string | null): string {
  if (!name) return "?";
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

export function statusColor(status: string): { bg: string; text: string; dot: string } {
  const map: Record<string, { bg: string; text: string; dot: string }> = {
    pending:     { bg: "#FFFBEB", text: "#B45309", dot: "#F59E0B" },
    accepted:    { bg: "#EFF6FF", text: "#1D4ED8", dot: "#3B82F6" },
    in_progress: { bg: "#F5F3FF", text: "#6D28D9", dot: "#8B5CF6" },
    completed:   { bg: "#F0FDF4", text: "#15803D", dot: "#22C55E" },
    cancelled:   { bg: "#FEF2F2", text: "#B91C1C", dot: "#EF4444" },
    declined:    { bg: "#FEF2F2", text: "#B91C1C", dot: "#EF4444" },
    available:   { bg: "#F0FDF4", text: "#15803D", dot: "#22C55E" },
    busy:        { bg: "#FFFBEB", text: "#B45309", dot: "#F59E0B" },
    offline:     { bg: "#F9FAFB", text: "#6B7280", dot: "#9CA3AF" },
    approved:    { bg: "#F0FDF4", text: "#15803D", dot: "#22C55E" },
    rejected:    { bg: "#FEF2F2", text: "#B91C1C", dot: "#EF4444" },
    open:        { bg: "#FEF2F2", text: "#B91C1C", dot: "#EF4444" },
    reviewing:   { bg: "#FFFBEB", text: "#B45309", dot: "#F59E0B" },
    resolved:    { bg: "#F0FDF4", text: "#15803D", dot: "#22C55E" },
    dismissed:   { bg: "#F9FAFB", text: "#6B7280", dot: "#9CA3AF" },
  };
  return map[status] ?? { bg: "#F9FAFB", text: "#6B7280", dot: "#9CA3AF" };
}

export function clsx(...classes: (string | false | undefined | null)[]): string {
  return classes.filter(Boolean).join(" ");
}
