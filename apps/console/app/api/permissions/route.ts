import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyAdminSession } from "@/lib/admin-guard";
import {
  fetchRootPermissionsMatrix,
  saveRootPermissionsMatrix,
} from "@/features/permissions/server/storage-service";
import { logAudit } from "@/features/audit-logs/server/audit-log";
import { DatabaseConflictError } from "@/features/database/model/errors";

const roleSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(1),
  description: z.string().default(""),
  app_id: z.null().optional(),
  is_system: z.boolean().optional(),
  permissions: z.array(z.string().regex(/^[^:]+:.+$/)).default([]),
});
const permissionSchema = z.string().regex(/^[^:]+:.+$/, "Permissions must use resource:action format");
const updateSchema = z.object({
  roleId: z.string().optional(),
  permissions: z.array(permissionSchema).optional(),
  role: roleSchema.optional(),
  roles: z.array(roleSchema).optional(),
  rolePermissions: z.record(z.string(), z.array(permissionSchema)).optional(),
}).refine((body) => body.roleId || body.role || body.roles || body.rolePermissions, "No IAM update was provided");

export async function GET() {
  const authCheck = await verifyAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const matrix = await fetchRootPermissionsMatrix();
    return NextResponse.json({
      ok: true,
      data: matrix,
    });
  } catch (err: any) {
    return NextResponse.json(
      { ok: false, error: err.message || "Failed to fetch matrix" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const authCheck = await verifyAdminSession();
  if (!authCheck.authorized) {
    return NextResponse.json(
      { ok: false, error: authCheck.error },
      { status: authCheck.status }
    );
  }

  try {
    const parsed = updateSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || "Invalid IAM update" }, { status: 400 });
    const body = parsed.data;
    const current = await fetchRootPermissionsMatrix();

    let updatedRoles = [...current.roles];
    const updatedPerms = { ...current.rolePermissions };

    // 1. Update permissions for a specific role
    if (body.roleId && Array.isArray(body.permissions)) {
      updatedPerms[body.roleId] = body.permissions;
    }

    // 2. Add or update role definition
    const role = body.role;
    if (role) {
      const idx = updatedRoles.findIndex((r) => r.id === role.id);
      if (idx >= 0) {
        updatedRoles[idx] = { ...updatedRoles[idx], ...role };
      } else {
        updatedRoles.push(role);
      }
    }

    // Batch updates still persist only relational roles and permission strings.
    if (body.roles && Array.isArray(body.roles)) {
      updatedRoles = body.roles;
    }
    if (body.rolePermissions && typeof body.rolePermissions === "object") {
      Object.assign(updatedPerms, body.rolePermissions);
    }

    const saved = await saveRootPermissionsMatrix({
      roles: updatedRoles,
      resources: current.resources,
      rolePermissions: updatedPerms,
    });

    if (!saved) {
      return NextResponse.json(
        { ok: false, error: "Lưu ma trận phân quyền thất bại" },
        { status: 500 }
      );
    }

    await logAudit({
      actorId: authCheck.user.sub,
      action: "iam.permissions.updated",
      targetType: "iam_role",
      targetId: body.roleId || body.role?.id || null,
      changes: { roleCount: updatedRoles.length, permissionCount: body.permissions?.length ?? null },
    });

    return NextResponse.json({
      ok: true,
      message: "Đã lưu ma trận phân quyền vào IAM relational tables",
      data: saved,
    });
  } catch (err: unknown) {
    const conflict = err instanceof DatabaseConflictError || (typeof err === "object" && err !== null && "code" in err && err.code === "23505");
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Lỗi xử lý yêu cầu" },
      { status: conflict ? 409 : 500 }
    );
  }
}
