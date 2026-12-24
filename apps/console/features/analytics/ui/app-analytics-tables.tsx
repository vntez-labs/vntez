import type { AppAnalyticsEventRow, AppAnalyticsPageRow } from "../model/types";

export function AppAnalyticsTables({
  pages,
  events,
}: {
  pages: AppAnalyticsPageRow[];
  events: AppAnalyticsEventRow[];
}) {
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <AnalyticsTable
        title="Top pages"
        description="Pages ranked by views."
        columns={["Path", "Views", "Visitors"]}
        rows={pages.map((page) => [page.path, formatNumber(page.views), formatNumber(page.visitors)])}
        empty="Page views will appear after the SDK records a page."
      />
      <AnalyticsTable
        title="Top events"
        description="Named events sent with track()."
        columns={["Event", "Count", "Visitors"]}
        rows={events.map((event) => [event.event_name, formatNumber(event.events), formatNumber(event.visitors)])}
        empty="Custom events will appear after this app calls track()."
      />
    </div>
  );
}

function AnalyticsTable({
  title,
  description,
  columns,
  rows,
  empty,
}: {
  title: string;
  description: string;
  columns: string[];
  rows: string[][];
  empty: string;
}) {
  return (
    <section className="console-panel min-w-0 rounded-xl border border-border/80 shadow-sm">
      <header className="border-b border-border/80 px-5 py-4 sm:px-6">
        <h2 className="text-base font-semibold text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      </header>
      {rows.length ? (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>{columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${row[0]}-${index}`}>
                  {row.map((value, cellIndex) => (
                    <td key={`${cellIndex}-${value}`} className={cellIndex === 0 ? "max-w-[260px] truncate font-medium text-foreground" : "tabular-nums text-muted-foreground"}>
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="px-5 py-8 text-center text-sm text-muted-foreground sm:px-6">{empty}</p>
      )}
    </section>
  );
}

function formatNumber(value: number) {
  return new Intl.NumberFormat().format(value);
}
