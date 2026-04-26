import { formatInTimeZone } from "date-fns-tz";

const NHL_TZ = "America/New_York";

export function nhlToday(): string {
  return formatInTimeZone(new Date(), NHL_TZ, "yyyy-MM-dd");
}

export function nhlYesterday(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return formatInTimeZone(d, NHL_TZ, "yyyy-MM-dd");
}

export function formatGameTime(isoUtc: string): string {
  const d = new Date(isoUtc);
  return d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function formatDayLabel(date: string): string {
  const today = nhlToday();
  if (date === today) return "Today";
  const tomorrow = new Date();
  tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
  if (date === formatInTimeZone(tomorrow, NHL_TZ, "yyyy-MM-dd")) return "Tomorrow";
  const d = new Date(`${date}T12:00:00Z`);
  return d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}
