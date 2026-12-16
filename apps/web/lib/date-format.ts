export function formatIsoDate(value: string | null | undefined, locale = "vi-VN") {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || "";
  const parts = value.split("-").map(Number);
  const year = parts[0] ?? 0;
  const month = parts[1] ?? 1;
  const day = parts[2] ?? 1;
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(Date.UTC(year, month - 1, day)));
}
