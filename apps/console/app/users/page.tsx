"use client";

import React, { useEffect } from "react";
import { AuthGuard } from "@workspace/auth/guard";
import { ConsoleShell } from "@/components/console/shell/shell";
import { useUsersStore } from "../../features/users/model/users-store";
import { UsersTableHeader } from "../../features/users/ui/users-table-header";
import { UsersTable } from "../../features/users/ui/users-table";
import { UserDetailDrawer } from "../../features/users/ui/user-detail-drawer";
import { UsersModals } from "../../features/users/ui/users-modals";
import { UserEditModal } from "../../features/users/ui/user-edit-modal";

export default function UsersPage() {
  return (
    <AuthGuard>
      <ConsoleShell>
        <UsersContent />
      </ConsoleShell>
    </AuthGuard>
  );
}

function UsersContent() {
  const fetchUsers = useUsersStore((s) => s.fetchUsers);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return (
    <div className="space-y-6 min-w-0 w-full max-w-full">
      <UsersTableHeader />
      <UsersTable />
      <UserDetailDrawer />
      <UsersModals />
      <UserEditModal />
    </div>
  );
}
