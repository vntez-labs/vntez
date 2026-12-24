import { getAppAnalytics, updateAppAnalytics } from "@/features/analytics/server/app-analytics-api";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, context: RouteContext) {
  return getAppAnalytics(request, context);
}

export async function POST(request: Request, context: RouteContext) {
  return updateAppAnalytics(request, context);
}
