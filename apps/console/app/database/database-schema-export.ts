import type { TableMeta } from "./types";

export const ALL_TABLES_SCOPE = "__all_tables__";

function quoteIdentifier(identifier: string) {
  return `"${identifier.replaceAll('"', '""')}"`;
}

function formatTable(table: TableMeta) {
  const primaryKeys = table.columns.filter((column) => column.isPrimaryKey);
  const columns = table.columns.map((column) => {
    const isPrimaryKey = column.isPrimaryKey || column.name === table.primaryKey;
    const parts = [quoteIdentifier(column.name), column.type || "text"];

    if (column.required || isPrimaryKey) parts.push("NOT NULL");
    if (column.defaultVal !== null && column.defaultVal !== undefined) {
      parts.push(`DEFAULT ${column.defaultVal}`);
    }

    return `  ${parts.join(" ")}`;
  });

  const keyColumns = primaryKeys.length
    ? primaryKeys.map((column) => column.name)
    : table.columns.some((column) => column.name === table.primaryKey)
      ? [table.primaryKey]
      : [];

  if (keyColumns.length) {
    columns.push(`  PRIMARY KEY (${keyColumns.map(quoteIdentifier).join(", ")})`);
  }

  return `CREATE TABLE IF NOT EXISTS "public".${quoteIdentifier(table.name)} (\n${columns.join(",\n")}\n);`;
}

export function buildSchemaSql(tables: TableMeta[], scope: string) {
  const selectedTables = scope === ALL_TABLES_SCOPE
    ? tables
    : tables.filter((table) => table.name === scope);

  if (selectedTables.length === 0) return "";

  const selectedTableName = selectedTables[0]?.name ?? scope;
  const scopeLabel = scope === ALL_TABLES_SCOPE
    ? `All public tables (${selectedTables.length})`
    : `Table: public.${selectedTableName}`;

  return [
    "-- VNTEZ database schema export",
    `-- ${scopeLabel}`,
    "-- Schema metadata only. No table rows are included.",
    ...selectedTables.map(formatTable),
  ].join("\n\n");
}

export function getSchemaExportFilename(scope: string) {
  const name = scope === ALL_TABLES_SCOPE ? "database" : scope;
  const safeName = name.replace(/[^a-zA-Z0-9_-]/g, "_");
  return `vntez-schema-${safeName}.sql`;
}
