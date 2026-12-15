export const queryKeys = {
  apps: {
    list: ["apps"] as const,
    detail: (id: string) => ["apps", "detail", id] as const,
  },
  users: { list: ["users"] as const },
  blog: { list: ["blog", "posts"] as const },
  telebot: { subscribers: ["telebot", "subscribers"] as const },
  database: {
    tables: ["database", "tables"] as const,
    rows: (table: string, page: number, limit: number, search: string, sortBy = "", sortOrder = "desc") =>
      ["database", "rows", table, page, limit, search, sortBy, sortOrder] as const,
  },
}
