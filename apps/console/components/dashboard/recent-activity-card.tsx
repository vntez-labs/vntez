import { ConsoleStatus } from "@/components/console-status"
import type { DashboardStats } from "./dashboard-types"
export function RecentActivityCard({
  stats,
}: {
  stats: DashboardStats | null
}) {
  if (!stats) return null
  return (
    <section className="console-panel">
      <h2 className="console-panel-heading">Recent authorization code activity</h2>
      {stats.recentEvents.length ? (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left">
            <thead>
              <tr>
                <th scope="col">Application</th>
                <th scope="col">Created at</th>
                <th scope="col">Code status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {stats.recentEvents.map((event, i) => (
                <tr key={`${event.createdAt}-${i}`}>
                  <td>
                    <span className="block font-medium">
                      {stats.appsList.find((a) => a.id === event.clientId)
                        ?.name ?? event.clientId}
                    </span>
                    <span className="block font-mono text-xs text-muted-foreground">
                      {event.clientId}
                    </span>
                  </td>
                  <td className="text-xs whitespace-nowrap text-muted-foreground">
                    <time dateTime={event.createdAt}>
                      {new Date(event.createdAt).toLocaleString("en-US")}
                    </time>
                  </td>
                  <td>
                    <ConsoleStatus
                      tone={
                        event.used
                          ? "success"
                          : new Date(event.expiresAt).getTime() <= Date.now()
                            ? "warning"
                            : "info"
                      }
                    >
                      {event.used
                        ? "Used"
                        : new Date(event.expiresAt).getTime() <= Date.now()
                          ? "Expired, unused"
                          : "Unused"}
                    </ConsoleStatus>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="console-empty">No authorization code activity yet.</p>
      )}
    </section>
  )
}
