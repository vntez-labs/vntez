import type { WebMessages } from "@workspace/langs/web";

export type WebCopyKey = string;
export type WebCopy = (key: WebCopyKey) => string;

export function resolveWebCopy(messages: WebMessages, key: WebCopyKey): string {
  return (messages.Copy as Record<string, string>)[key] ?? key;
}

export function formatWebCopy(
  copy: WebCopy,
  key: WebCopyKey,
  values: Record<string, string | number>,
): string {
  return copy(key).replace(/\{(\w+)\}/g, (_, name: string) => String(values[name] ?? ""));
}
