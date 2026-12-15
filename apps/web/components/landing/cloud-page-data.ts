export const APP_SCOPES = [
  {
    id: "bman-pos",
    name: "BMAN POS",
    audience: "app_bman_pos",
    scopes: ["orders:write", "inventory:read", "receipts:upload"],
    granted: true,
  },
  {
    id: "solotype",
    name: "SoloType",
    audience: "app_solotype",
    scopes: ["profile:read", "sessions:write"],
    granted: true,
  },
  {
    id: "console",
    name: "VNTEZ Console",
    audience: "app_console",
    scopes: ["admin:none"],
    granted: false,
  },
] as const
