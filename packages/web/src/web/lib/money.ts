/** Whole Leones, e.g. 12500 -> "Le 12,500". */
export const le = (n: number) => `Le ${Math.round(n).toLocaleString("en-GB")}`;

export const signedLe = (n: number) => (n > 0 ? `+${le(n)}` : n < 0 ? `-${le(Math.abs(n))}` : le(0));

export const dateTime = (ms: number) =>
  new Date(ms).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export const dayLabel = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short", timeZone: "UTC" });
