import "server-only";
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { DeleteObjectCommand, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import { getR2Client, getR2BucketName } from "@/lib/r2-client";
import type { AppMetadata } from "./repository";

const PRIVATE_KEY = "private/apps-meta.enc.json";

function encryptionKey() {
  const encoded = process.env.APP_METADATA_ENCRYPTION_KEY;
  if (!encoded || !/^[a-fA-F0-9]{64}$/.test(encoded)) {
    throw new Error("APP_METADATA_ENCRYPTION_KEY must be a server-only 32-byte hex key");
  }
  return Buffer.from(encoded, "hex");
}

export function encryptMetadata(map: Record<string, AppMetadata>): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(map), "utf8"), cipher.final()]);
  return JSON.stringify({ version: 1, iv: iv.toString("base64"),
    tag: cipher.getAuthTag().toString("base64"), ciphertext: ciphertext.toString("base64") });
}

export function decryptMetadata(text: string): Record<string, AppMetadata> {
  const data = JSON.parse(text);
  if (data.version !== 1) throw new Error("Unsupported metadata encryption version");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(data.iv, "base64"));
  decipher.setAuthTag(Buffer.from(data.tag, "base64"));
  return JSON.parse(Buffer.concat([
    decipher.update(Buffer.from(data.ciphertext, "base64")), decipher.final(),
  ]).toString("utf8"));
}

function sanitizeMetadata(value: unknown): Record<string, AppMetadata> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(Object.entries(value).flatMap(([appId, raw]) => {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return [];
    const row = raw as Record<string, unknown>;
    return [[appId, {
      clientId: appId,
      redirectUris: Array.isArray(row.redirectUris) ? row.redirectUris.filter((uri): uri is string => typeof uri === "string") : [],
      isInternal: typeof row.isInternal === "boolean" ? row.isInternal : true,
      color: typeof row.color === "string" ? row.color : "#E5484D",
      platforms: Array.isArray(row.platforms) ? row.platforms.filter((item): item is string => typeof item === "string") : [],
      ctaLink: typeof row.ctaLink === "string" ? row.ctaLink : `/docs/${appId}`,
      docsPages: Array.isArray(row.docsPages) ? row.docsPages as AppMetadata["docsPages"] : [],
      legalDocuments: Array.isArray(row.legalDocuments) ? row.legalDocuments as AppMetadata["legalDocuments"] : [],
      remoteConfig: row.remoteConfig && typeof row.remoteConfig === "object" && !Array.isArray(row.remoteConfig)
        ? row.remoteConfig as Record<string, unknown>
        : {},
    } satisfies AppMetadata]];
  }));
}

async function readObject(key: string): Promise<string | null> {
  try {
    const result = await getR2Client().send(new GetObjectCommand({ Bucket: getR2BucketName(), Key: key }));
    const text = await result.Body?.transformToString();
    if (!text) throw new Error("Empty application metadata object");
    return text;
  } catch (error) {
    // Only a missing object permits fallback; outages must not overwrite the map.
    if (error instanceof Error && error.name === "NoSuchKey") return null;
    throw new Error("Application metadata read failed; save aborted");
  }
}

export async function fetchAppMetadataMap(): Promise<Record<string, AppMetadata>> {
  try {
    const encrypted = await readObject(PRIVATE_KEY);
    if (encrypted) return sanitizeMetadata(decryptMetadata(encrypted));
    const legacy = await readObject("apps_meta.json");
    return legacy ? sanitizeMetadata(JSON.parse(legacy)) : {};
  } catch {
    throw new Error("Application metadata is unavailable or invalid; check storage and the server encryption key");
  }
}

export async function saveEncryptedMetadata(body: string): Promise<boolean> {
  await getR2Client().send(new PutObjectCommand({
    Bucket: getR2BucketName(), Key: PRIVATE_KEY,
    Body: Buffer.from(body), ContentType: "application/json", CacheControl: "no-store",
  }));
  return true;
}

export async function deleteAppMetadata(appId: string): Promise<void> {
  const metadata = await fetchAppMetadataMap();
  delete metadata[appId];
  await saveEncryptedMetadata(encryptMetadata(metadata));
  await getR2Client().send(new DeleteObjectCommand({
    Bucket: getR2BucketName(), Key: "apps_meta.json",
  }));
}
