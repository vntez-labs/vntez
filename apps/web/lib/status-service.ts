export type ServiceHealthState =
  | "operational"
  | "degraded"
  | "outage"
  | "unknown"

export interface MonitoredServiceItem {
  id: string
  name: string
  state: ServiceHealthState
  responseTimeMs: number | null
  lastCheckedAt: string | null
  note: {
    vi: string
    en: string
  }
}

export interface SystemStatusReport {
  monitoringConfigured: boolean
  checkedAt: string
  services: MonitoredServiceItem[]
  incidents: {
    id: string
    title: string
    date: string
    status: string
  }[]
  maintenance: {
    id: string
    title: string
    window: string
  }[]
}

async function probeUrl(url: string): Promise<{ ok: boolean; ms: number | null }> {
  const start = Date.now()
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3500)
    const res = await fetch(url, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    })
    clearTimeout(timer)
    return { ok: res.ok, ms: Date.now() - start }
  } catch {
    return { ok: false, ms: null }
  }
}

export async function getSystemStatusReport(): Promise<SystemStatusReport> {
  const now = new Date().toISOString()
  const monitoringUrl = process.env.VNTEZ_MONITORING_URL?.trim()
  const iamUrl = process.env.VNTEZ_IAM_URL?.trim()

  if (monitoringUrl) {
    try {
      const res = await fetch(monitoringUrl, { cache: "no-store" })
      if (res.ok) {
        const data = (await res.json()) as Partial<SystemStatusReport>
        if (Array.isArray(data.services)) {
          return {
            monitoringConfigured: true,
            checkedAt: data.checkedAt ?? now,
            services: data.services,
            incidents: data.incidents ?? [],
            maintenance: data.maintenance ?? [],
          }
        }
      }
    } catch {
      // Fall through to honest unavailable state
    }
  }

  const iamProbe = iamUrl ? await probeUrl(`${iamUrl.replace(/\/$/, "")}/.well-known/jwks.json`) : null

  return {
    monitoringConfigured: false,
    checkedAt: now,
    services: [
      {
        id: "vntez-iam",
        name: "VNTEZ IAM (OAuth 2.0 / JWKS)",
        state: iamProbe ? (iamProbe.ok ? "operational" : "degraded") : "unknown",
        responseTimeMs: iamProbe?.ms ?? null,
        lastCheckedAt: iamProbe ? now : null,
        note: iamProbe
          ? {
              vi: "Kiểm tra trực tiếp endpoint JWKS khi tải trang; chưa có lịch sử uptime 24/7.",
              en: "Live point-in-time JWKS probe on page load; 24/7 historical uptime backend not connected.",
            }
          : {
              vi: "Chưa kết nối hệ thống giám sát tự động.",
              en: "Automated monitoring backend not configured.",
            },
      },
      {
        id: "edge-storage",
        name: "Edge Storage (S3 Gateway)",
        state: "unknown",
        responseTimeMs: null,
        lastCheckedAt: null,
        note: {
          vi: "Chưa kết nối endpoint telemetry công khai.",
          en: "Public telemetry endpoint not connected.",
        },
      },
      {
        id: "vntez-web",
        name: "VNTEZ Web & Docs",
        state: "unknown",
        responseTimeMs: null,
        lastCheckedAt: null,
        note: {
          vi: "Chưa cấu hình biến môi trường VNTEZ_MONITORING_URL.",
          en: "VNTEZ_MONITORING_URL is not configured.",
        },
      },
    ],
    incidents: [],
    maintenance: [],
  }
}
