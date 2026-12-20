import { redirect } from "next/navigation"
import { PUBLIC_CONFIG } from "@workspace/common/public-config"

const DOCS_BASE_URL = process.env.NODE_ENV === "development"
  ? "http://localhost:3004"
  : PUBLIC_CONFIG.urls.docs

interface DocsAppPageProps {
  params: Promise<{ appId: string }>
}

export const dynamic = "force-dynamic"

export default async function DocsAppPage({ params }: DocsAppPageProps) {
  const { appId } = await params
  redirect(`${DOCS_BASE_URL}/docs/${appId}`)
}
