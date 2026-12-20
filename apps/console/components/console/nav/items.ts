import { IconChartBar, IconCloud, IconCloud as IconCloudFilled, IconDatabase, IconDatabase as IconDatabaseFilled, IconFileText, IconFileText as IconFileTextFilled, IconKey, IconKey as IconKeyFilled, IconLayoutDashboard, IconLayoutDashboard as IconLayoutDashboardFilled, IconLayoutGrid as IconApps, IconLayoutGrid as IconAppsFilled, IconSend, IconSend as IconSendFilled, IconSettings, IconSettings as IconSettingsFilled, IconUser, IconUser as IconUserFilled } from "@workspace/ui/icons"

export const NAV_ITEMS = [
  { href: "/", label: "Overview", icon: IconLayoutDashboard, activeIcon: IconLayoutDashboardFilled, group: "Workspace" },
  { href: "/apps", label: "Applications", icon: IconApps, activeIcon: IconAppsFilled, group: "Workspace" },
  { href: "/analytics", label: "Analytics", icon: IconChartBar, activeIcon: IconChartBar, group: "Workspace" },
  { href: "/users", label: "Users", icon: IconUser, activeIcon: IconUserFilled, group: "Identity & Access" },
  { href: "/permissions", label: "Permissions", icon: IconKey, activeIcon: IconKeyFilled, group: "Identity & Access" },
  { href: "/database", label: "Database", icon: IconDatabase, activeIcon: IconDatabaseFilled, group: "Infrastructure" },
  { href: "/storage", label: "R2 Storage", icon: IconCloud, activeIcon: IconCloudFilled, group: "Infrastructure" },
  { href: "/telebot", label: "Telegram Subscribers", icon: IconSend, activeIcon: IconSendFilled, group: "Management" },
  { href: "/blog-posts", label: "Blog Posts", icon: IconFileText, activeIcon: IconFileTextFilled, group: "Management" },
  { href: "/settings", label: "Settings", icon: IconSettings, activeIcon: IconSettingsFilled, group: "Management" },
]
