import { redirect } from "next/navigation"
import { PUBLIC_CONFIG } from "@workspace/common/public-config"

const DOCS_BASE_URL = process.env.NODE_ENV === "development"
  ? "http://localhost:3004"
  : PUBLIC_CONFIG.urls.docs

export default function DocsPage() {
  redirect(DOCS_BASE_URL)
}
