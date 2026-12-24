import { IconAdjustmentsHorizontal as IconAdjustments, IconAdjustmentsHorizontal as IconAdjustmentsFilled, IconChartBar, IconChartBar as IconChartBarFilled, IconFileCode2 as IconFileCode, IconFileCode2 as IconFileCodeFilled, IconKey, IconKey as IconKeyFilled, IconScale, IconScale as IconScaleFilled, IconSettings, IconSettings as IconSettingsFilled, IconShieldCheck, IconShieldCheck as IconShieldCheckFilled, TablerIcon } from "@workspace/ui/icons"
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
    items: [
      { id: "remote-config", label: "Remote Config", icon: IconAdjustments, activeIcon: IconAdjustmentsFilled },
      { id: "analytics", label: "Analytics", icon: IconChartBar, activeIcon: IconChartBarFilled },
    ],
  },
]

export const APP_WORKSPACE_TABS = APP_NAV_GROUPS.flatMap((group) => group.items)
