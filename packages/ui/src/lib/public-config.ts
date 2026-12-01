/** Remote config is public. Strip credential-shaped fields at every nesting level. */
export function toPublicConfig(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(toPublicConfig);
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, child] of Object.entries(value)) {
      const normalized = key.replace(/[^a-z0-9]/gi, "").toLowerCase();
      if (/(secret|token|password|privatekey|apikey|credential|authorization)/.test(normalized)) continue;
      result[key] = toPublicConfig(child);
    }
    return result;
  }
  return value;
}
