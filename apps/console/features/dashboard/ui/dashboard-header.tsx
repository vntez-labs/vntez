import Link from "next/link"
import { IconPlus as Plus } from "@workspace/ui/icons"
import { buttonVariants } from "@workspace/ui/components/button"
import { ConsolePageHeader } from "@/components/console/page-header/page-header"

export function DashboardHeader() {
  return (
    <ConsolePageHeader
      title="Overview"
      actions={
        <>
          <Link
            href="/users"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            Users
          </Link>
          <Link href="/apps/editor" className={buttonVariants({ size: "sm" })}>
            <Plus className="size-3.5" />
            <span>New application</span>
          </Link>
        </>
      }
    />
  )
}
