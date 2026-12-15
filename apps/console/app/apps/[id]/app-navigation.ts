import {
  IconAdjustments,
  IconAdjustmentsFilled,
  IconFileCode,
  IconFileCodeFilled,
  IconKey,
  IconKeyFilled,
  IconScale,
  IconScaleFilled,
  IconSettings,
  IconSettingsFilled,
  IconShieldCheck,
  IconShieldCheckFilled,
  type TablerIcon,
} from "@tabler/icons-react"
import type { WorkspaceTab } from "./types"

export interface AppNavigationItem {
  id: WorkspaceTab
  label: string
  icon: TablerIcon
  activeIcon: TablerIcon
}

export const APP_NAV_GROUPS: { label: string; items: AppNavigationItem[] }[] = [
  {
    label: "Configuration",
    items: [
      { id: "general", label: "General", icon: IconSettings, activeIcon: IconSettingsFilled },
      { id: "oauth", label: "OAuth & Credentials", icon: IconKey, activeIcon: IconKeyFilled },
      { id: "permissions", label: "Roles & Permissions", icon: IconShieldCheck, activeIcon: IconShieldCheckFilled },
    ],
  },
  {
    label: "Content",
    items: [
      { id: "docs", label: "Documentation", icon: IconFileCode, activeIcon: IconFileCodeFilled },
      { id: "legal", label: "Legal Documents", icon: IconScale, activeIcon: IconScaleFilled },
    ],
  },
  {
    label: "Runtime",
    items: [{ id: "remote-config", label: "Remote Config", icon: IconAdjustments, activeIcon: IconAdjustmentsFilled }],
  },
]

export const APP_WORKSPACE_TABS = APP_NAV_GROUPS.flatMap((group) => group.items)
