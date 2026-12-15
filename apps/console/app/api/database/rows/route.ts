import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { verifyAdminSession } from "@/lib/admin-guard";

export async function GET(req: NextRequest) {
  const authCheck = await verifyAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const { searchParams } = new URL(req.url);
  const table = searchParams.get("table");
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "25", 10)));
  const search = searchParams.get("search")?.trim() || "";
  const sortBy = searchParams.get("sortBy")?.trim();
  const sortOrder = searchParams.get("sortOrder") === "asc" ? true : false;

  if (!table) {
    return NextResponse.json({ error: "Missing table parameter" }, { status: 400 });
  }

  try {
    const supabase = getSupabaseAdminClient() as any;
    const fromIndex = (page - 1) * limit;
    const toIndex = fromIndex + limit - 1;

    let query = supabase.from(table).select("*", { count: "exact" });

    let schemaColumns: { column_name: string; data_type?: string }[] = [];
    if (sortBy || search) {
      const { data: schema, error: schemaError } = await supabase.rpc("get_table_metadata_with_counts");
      if (schemaError) throw schemaError;
      schemaColumns = (schema?.columns || []).filter(
        (column: { table_name?: string }) => column.table_name === table,
      );
    }

    if (sortBy) {
      const isKnownColumn = schemaColumns.some((column) => column.column_name === sortBy);
      if (!isKnownColumn) {
        return NextResponse.json({ error: "Unknown sort column" }, { status: 400 });
      }
      query = query.order(sortBy, { ascending: sortOrder });
    }

    if (search) {
      const term = search.slice(0, 100).replace(/[%,_*()\\"']/g, " ").trim();
      const textColumns = schemaColumns
        .filter((column) => {
          const type = (column.data_type || "").toLowerCase();
          return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(column.column_name) &&
            (type === "text" || type.includes("character") || type.includes("varchar"));
        })
        .slice(0, 40);
      if (!term || textColumns.length === 0) {
        return NextResponse.json({ error: "Text search is not available for this table" }, { status: 400 });
      }
      query = query.or(textColumns.map((column) => `${column.column_name}.ilike.%${term}%`).join(","));
    }

    query = query.range(fromIndex, toIndex);

    const { data, count, error } = await query;
    if (error) throw error;

    const rows = data || [];

    return NextResponse.json({
      success: true,
      rows,
      totalCount: count ?? rows.length,
      page,
      limit,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error querying table rows";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const authCheck = await verifyAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const { table, data } = await req.json();
    if (!table || !data || typeof data !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient() as any;
    const { data: inserted, error } = await supabase.from(table).insert(data).select();
    if (error) throw error;

    return NextResponse.json({ success: true, row: inserted?.[0] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error inserting row";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const authCheck = await verifyAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const { table, pkField, pkValue, data } = await req.json();
    if (!table || !pkField || pkValue === undefined || !data) {
      return NextResponse.json({ error: "Missing required update fields" }, { status: 400 });
    }

    const supabase = getSupabaseAdminClient() as any;
    // Exclude primary key from update payload to prevent postgres PK mutation errors
    const { [pkField]: _ignored, ...updatePayload } = data;
    const matchVal =
      !isNaN(Number(pkValue)) && (pkField === "chat_id" || typeof pkValue === "number")
        ? Number(pkValue)
        : pkValue;

    const { data: updated, error } = await supabase
      .from(table)
      .update(updatePayload)
      .match({ [pkField]: matchVal })
      .select();

    if (error) throw error;

    return NextResponse.json({ success: true, row: updated?.[0] });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error updating row";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const authCheck = await verifyAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const { table, pkField, pks } = await req.json();
    if (!table || !pkField || !Array.isArray(pks) || pks.length === 0) {
      return NextResponse.json({ error: "Missing delete parameters" }, { status: 400 });
    }

    const validPks = pks.filter((p: any) => p !== undefined && p !== null && String(p).trim() !== "");
    if (validPks.length === 0) {
      return NextResponse.json({ error: "Danh sách khóa chính xóa không hợp lệ" }, { status: 400 });
    }

    const formattedPks = pkField === "chat_id" ? validPks.map(Number) : validPks;
    const supabase = getSupabaseAdminClient() as any;
    const { error } = await supabase.from(table).delete().in(pkField, formattedPks);
    if (error) throw error;

    return NextResponse.json({ success: true, count: validPks.length });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "Error deleting rows";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
