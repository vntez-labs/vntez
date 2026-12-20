/** Stable public endpoints and browser-safe project configuration for VNTEZ apps. */
export const PUBLIC_CONFIG = {
  urls: {
    portal: "https://vntez.vercel.app",
    console: "https://vntez-console.vercel.app",
    docs: "https://vntez-docs.vercel.app",
    trust: "https://vntez-trust.vercel.app",
    iamIssuer: "https://vntez-iam.vercel.app",
    iamApi: "https://iam.hnamhocit.workers.dev",
    analyticsApi: "https://analytics.hnamhocit.workers.dev",
    telebotApi: "https://telebot.hnamhocit.workers.dev",
    uploadWorker: "https://upload.hnamhocit.workers.dev",
  },
  supabase: {
    url: "https://stbswcnsitztbusqrdhi.supabase.co",
    publishableKey: "sb_publishable_Pjw68YY4m28WZaTUgiT17A_LZUhMGLx",
  },
} as const;
