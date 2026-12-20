export function requireEnv(name: string, value: string | undefined, minLength = 1): string {
  const normalized = value?.trim();
  if (!normalized) throw new Error(`${name} is required`);
  if (normalized.length < minLength) {
    throw new Error(`${name} must contain at least ${minLength} characters`);
  }
  return normalized;
}
