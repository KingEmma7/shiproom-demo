const ACCRA_TZ = "Africa/Accra";

export function formatAccraTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GH", {
    timeZone: ACCRA_TZ,
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(iso));
}

export function formatAccraRelative(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  return `${hours}h ago`;
}
