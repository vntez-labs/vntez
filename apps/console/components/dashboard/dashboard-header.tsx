import Link from "next/link"
import { buttonVariants } from "@workspace/ui/components/button"
import type { DashboardStats } from "./dashboard-types"
export function DashboardHeader({ stats }: { stats: DashboardStats | null }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1>Overview</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Applications, users, and OAuth authorization code activity.
        </p>
      </div>
      <div className="flex gap-2">
        <Link
          href="/users"
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          Users
        </Link>
        <Link href="/apps" className={buttonVariants({ size: "sm" })}>
          Manage apps{stats ? ` (${stats.summary.totalApps})` : ""}
        </Link>
      </div>
    </div>
  )
}
