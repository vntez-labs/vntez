import { NextResponse } from "next/server";
import { getSupabaseAdminClient } from "@/lib/supabase";
import { verifyAdminSession } from "@/lib/admin-guard";
import type { TableMeta, ColumnMeta } from "@/features/database/model/types";

export type { TableMeta, ColumnMeta };

export async function GET() {
  const authCheck = await verifyAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json(
      { error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const supabase = getSupabaseAdminClient();
    // 1. Get list of tables using a custom RPC function
    const { data: tablesData, error: tablesError } = await supabase
      .rpc('get_public_tables_list');
    if (tablesError) {
      console.error('Tables query failed:', tablesError);
      throw tablesError;
    }

    // 2. Get table metadata - fallback to basic info if function doesn't exist
    let columnsData: any[] = [];
    let pkData: any[] = [];
    let tableCounts: any[] = [];

    try {
      const { data: metadata, error: metadataError } = await supabase
        .rpc('get_table_metadata_with_counts');
      
      if (!metadataError && metadata) {
        columnsData = metadata.columns || [];
        pkData = metadata.primary_keys || [];
        tableCounts = metadata.table_counts || [];
      } else {
        // Metadata function not available, using fallback
        // Fallback to basic table info without column details
        columnsData = tablesData.map((t: {table_name: string}) => ({
          table_name: t.table_name,
          column_name: 'id',
          data_type: 'text',
          is_nullable: false,
          column_default: null
        }));
        pkData = tablesData.map((t: {table_name: string}) => ({
          table_name: t.table_name,
          column_name: 'id'
        }));
      }
    } catch (err) {
      // Failed to fetch metadata
      // Continue with fallback data
    }

    // 4. Build enhanced table metadata with counts
    const enhancedTables: TableMeta[] = tablesData.map((table: {table_name: string}) => {
      const tableName = table.table_name;
      
      // Get columns for this table
      const tableColumns = columnsData
        .filter((c: any) => c.table_name === tableName)
        .map((col: any) => ({
          name: col.column_name,
          type: col.data_type || 'text',
          isPrimaryKey: pkData.some((pk: any) => 
            pk.table_name === tableName && pk.column_name === col.column_name
          ),
          required: col.is_nullable === false,
          defaultVal: col.column_default
        } as ColumnMeta));

      // Fallback if no columns found
      if (tableColumns.length === 0) {
        tableColumns.push({
          name: 'id',
          type: 'text',
          isPrimaryKey: true,
          required: true,
          defaultVal: null
        });
      }

      const primaryKey = pkData.find((pk: any) => pk.table_name === tableName)?.column_name || 'id';
      const rowCount = tableCounts.find((tc: any) => tc.table_name === tableName)?.row_count || 0;

      return {
        name: tableName,
        primaryKey,
        rowCount,
        columns: tableColumns
      };
    });

    if (enhancedTables.length === 0) {
      return NextResponse.json({
        success: false,
        error: "No tables found in database",
        tables: []
      }, { status: 404 });
    }

    if (!enhancedTables || enhancedTables.length === 0) {
      // No tables found in database
      return NextResponse.json({
        success: true,
        tables: [],
        count: 0,
        totalRows: 0,
        message: "Không tìm thấy bảng nào trong cơ sở dữ liệu"
      });
    }

    const responseData = {
      success: true,
      tables: enhancedTables,
      count: enhancedTables.length,
      totalRows: enhancedTables.reduce((sum, table) => sum + table.rowCount, 0)
    };


    return NextResponse.json(responseData);
  } catch (err: unknown) {
    // Database tables listing error
    const error = err instanceof Error ? err : new Error("Unknown error");
    
    // Declare variables at the top level
    let fallbackTablesData: any[] = [];
    let columnsData: any[] = [];
    let pkData: any[] = [];
    
    // Return basic table list even if metadata fails
    fallbackTablesData = [];
    if (fallbackTablesData.length > 0) {
      const basicTables = fallbackTablesData.map((t: {table_name: string}) => ({
        name: t.table_name,
        primaryKey: 'id',
        rowCount: 0,
        columns: [{
          name: 'id',
          type: 'text',
          isPrimaryKey: true,
          required: true,
          defaultVal: null
        }]
      }));
      
      return NextResponse.json({ 
        success: true,
        tables: basicTables,
        warning: "Limited metadata available: " + error.message
      });
    }

    const statusCode = error.message.includes("permission denied") ? 403 : 
                     error.message.includes("not found") ? 404 : 500;
    
    return NextResponse.json({
      success: false,
      error: "Database tables listing failed",
      message: error.message,
      details: process.env.NODE_ENV === "development" ? {
        stack: error.stack,
        tablesData: fallbackTablesData,
        columnsData: columnsData || [],
        pkData: pkData || []
      } : undefined
    }, { 
      status: statusCode 
    });
  }
}
