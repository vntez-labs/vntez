export function toIsoDate(value: string | undefined, fallback: string) {
  if (!value) return fallback;
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  const legacy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  return legacy ? `${legacy[3]}-${legacy[2]}-${legacy[1]}` : fallback;
}

export function formatIsoDate(value: string | null | undefined, locale = "vi-VN") {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return value || "";
  return new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" })
    .format(new Date(`${value}T00:00:00Z`));
}
