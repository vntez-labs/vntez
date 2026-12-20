export function formatIsoDate(value: string | null | undefined, locale = "vi-VN"): string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || "";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1)));
}

export function toIsoDate(value: string | undefined, fallback: string): string {
  if (!value) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const legacy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  return legacy ? `${legacy[3]}-${legacy[2]}-${legacy[1]}` : fallback;
}
