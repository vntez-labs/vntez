import { defineDocs } from "fumadocs-mdx/macro";
import { loader } from "fumadocs-core/source";
import { z } from "zod";
import { i18n } from "@/lib/i18n";

const legalFrontmatterSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  icon: z.string().optional(),
  full: z.boolean().optional(),
  documentId: z.string().optional(),
  productId: z.string().optional(),
  docType: z
    .enum([
      "terms",
      "privacy",
      "aup",
      "cookies",
      "identity",
      "security",
      "retention",
      "subprocessors",
      "vulnerability",
      "dsr",
      "sla",
      "limitations",
      "support",
      "changelog",
      "versions",
      "contact",
    ])
    .optional(),
  version: z.string().default("2.0-draft"),
  status: z
    .enum(["draft", "published", "superseded", "archived"])
    .default("draft"),
  effectiveDate: z.string().optional(),
  lastUpdated: z.string().default("2026-12-15"),
  previousVersion: z
    .object({
      version: z.string(),
      href: z.string(),
    })
    .optional(),
  applicableProducts: z.array(z.string()).default(["All VNTEZ Services"]),
});

const docs = defineDocs({
  dir: "content/legal",
  docs: {
    schema: legalFrontmatterSchema,
  },
});

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
  i18n,
});
