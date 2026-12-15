import { create } from "zustand"
import { api } from "@workspace/ui/lib/api-client"
import { toast } from "@workspace/ui/components/toaster"
import type { RoleDefinition } from "./permissions-types"
import {
  STANDARD_RESOURCES,
  STANDARD_ACTIONS,
  ALL_PERMISSIONS,
  ROOT_DEFAULT_ROLES,
} from "./permissions-constants"

interface PermissionsState {
  resources: string[]
  actions: string[]
  roles: RoleDefinition[]
  selectedRoleId: string
  rolePermissions: Record<string, Set<string>>
  dirtyRoleIds: Set<string>
  isLoading: boolean
  isSaving: boolean
  saveMessage: string | null
  saveError: string | null

  isCreateRoleOpen: boolean
  newRoleName: string
  newRoleDescription: string
  isCreateResourceOpen: boolean
  newResourceName: string
  newResourceDescription: string

  fetchMatrix: () => Promise<void>
  setSelectedRoleId: (roleId: string) => void
  togglePermission: (roleId: string, permission: string) => void
  grantAllRolePermissions: (roleId: string) => void
  revokeAllRolePermissions: (roleId: string) => void
  saveRolePermissions: (roleId: string) => Promise<void>

  openCreateRoleModal: () => void
  closeCreateRoleModal: () => void
  setNewRoleName: (name: string) => void
  setNewRoleDescription: (desc: string) => void
  handleCreateRole: () => Promise<void>

  openCreateResourceModal: () => void
  closeCreateResourceModal: () => void
  setNewResourceName: (name: string) => void
  setNewResourceDescription: (desc: string) => void
  handleCreateResource: () => Promise<void>
}

export const usePermissionsStore = create<PermissionsState>((set, get) => ({
  resources: STANDARD_RESOURCES,
  actions: STANDARD_ACTIONS,
  roles: ROOT_DEFAULT_ROLES,
  selectedRoleId: "developer",
  rolePermissions: {},
  dirtyRoleIds: new Set<string>(),
  isLoading: false,
  isSaving: false,
  saveMessage: null,
  saveError: null,

  isCreateRoleOpen: false,
  newRoleName: "",
  newRoleDescription: "",
  isCreateResourceOpen: false,
  newResourceName: "",
  newResourceDescription: "",

  fetchMatrix: async () => {
    set({ isLoading: true, saveError: null })
    try {
      const res = await api.get<{
        ok?: boolean
        data?: {
          resources?: string[]
          actions?: string[]
          roles?: RoleDefinition[]
          rolePermissions?: Record<string, string[]>
        }
      }>("/api/permissions")

      if (res.ok && res.data) {
        const { resources, actions, roles, rolePermissions } = res.data
        const resKeys =
          Array.isArray(resources) && resources.length > 0
            ? resources
            : STANDARD_RESOURCES
        const actKeys =
          Array.isArray(actions) && actions.length > 0
            ? actions
            : STANDARD_ACTIONS
        const roleDefs: RoleDefinition[] =
          Array.isArray(roles) && roles.length > 0 ? roles : ROOT_DEFAULT_ROLES
        const permsMap: Record<string, Set<string>> = {}

        roleDefs.forEach((r) => {
          const list: string[] = rolePermissions?.[r.id] || r.permissions || []
          permsMap[r.id] = list.includes("*:*")
            ? new Set(ALL_PERMISSIONS)
            : new Set(list)
        })

        set({
          resources: resKeys,
          actions: actKeys,
          roles: roleDefs,
          rolePermissions: permsMap,
          dirtyRoleIds: new Set<string>(),
        })
      }
    } catch (err) {
      console.warn("Failed to load Root permissions matrix:", err)
    } finally {
      set({ isLoading: false })
    }
  },

  setSelectedRoleId: (roleId) =>
    set({ selectedRoleId: roleId, saveMessage: null, saveError: null }),

  togglePermission: (roleId, permission) => {
    const current = get().rolePermissions[roleId] || new Set<string>()
    const updated = new Set(current)
    if (updated.has(permission)) updated.delete(permission)
    else updated.add(permission)
    if (updated.has("*:*")) updated.delete("*:*")

    const dirty = new Set(get().dirtyRoleIds)
    dirty.add(roleId)

    set({
      rolePermissions: { ...get().rolePermissions, [roleId]: updated },
      dirtyRoleIds: dirty,
      saveMessage: null,
      saveError: null,
    })
  },

  grantAllRolePermissions: (roleId) => {
    const { resources, actions } = get()
    const allPerms: string[] = []
    resources.forEach((r) => {
      actions.forEach((a) => {
        allPerms.push(`${r}:${a}`)
      })
    })
    const dirty = new Set(get().dirtyRoleIds)
    dirty.add(roleId)

    set({
      rolePermissions: {
        ...get().rolePermissions,
        [roleId]: new Set(allPerms),
      },
      dirtyRoleIds: dirty,
      saveMessage: null,
      saveError: null,
    })
  },

  revokeAllRolePermissions: (roleId) => {
    const dirty = new Set(get().dirtyRoleIds)
    dirty.add(roleId)

    set({
      rolePermissions: {
        ...get().rolePermissions,
        [roleId]: new Set<string>(),
      },
      dirtyRoleIds: dirty,
      saveMessage: null,
      saveError: null,
    })
  },

  saveRolePermissions: async (roleId) => {
    const { rolePermissions } = get()
    set({ isSaving: true, saveError: null, saveMessage: null })
    const currentPerms = Array.from(rolePermissions[roleId] || [])

    try {
      const res = await api.post<{ ok: boolean; message?: string }>(
        "/api/permissions",
        {
          roleId,
          permissions: currentPerms,
        }
      )

      if (res.ok) {
        const dirty = new Set(get().dirtyRoleIds)
        dirty.delete(roleId)
        toast.success(
          `Saved ${currentPerms.length} permissions for role "${roleId}".`
        )
        set({
          isSaving: false,
          dirtyRoleIds: dirty,
          saveMessage: `Saved (${currentPerms.length} permissions)`,
        })
      } else {
        throw new Error("Save failed")
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Unknown error"
      toast.error(`Failed to save permissions: ${msg}`)
      set({
        isSaving: false,
        saveError: "Failed to save permissions matrix.",
      })
    }
  },

  openCreateRoleModal: () =>
    set({ isCreateRoleOpen: true, newRoleName: "", newRoleDescription: "" }),
  closeCreateRoleModal: () => set({ isCreateRoleOpen: false }),
  setNewRoleName: (newRoleName) => set({ newRoleName }),
  setNewRoleDescription: (newRoleDescription) => set({ newRoleDescription }),

  handleCreateRole: async () => {
    const { newRoleName, newRoleDescription, roles, rolePermissions } = get()
    if (!newRoleName.trim()) return

    const id = newRoleName
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_")
      .replace(/^_+|_+$/g, "")
    const newRole: RoleDefinition = {
      id,
      name: newRoleName.trim(),
      description: newRoleDescription.trim() || "Custom root-level role",
      app_id: null,
      is_system: false,
      permissions: [],
    }

    set({
      roles: [...roles, newRole],
      rolePermissions: { ...rolePermissions, [id]: new Set<string>() },
      selectedRoleId: id,
      isCreateRoleOpen: false,
      newRoleName: "",
      newRoleDescription: "",
    })

    try {
      await api.post("/api/permissions", { role: newRole })
      toast.success(`Created root role "${newRole.name}".`)
    } catch {
      toast.info(`Created root role "${newRole.name}" locally.`)
    }
  },

  openCreateResourceModal: () =>
    set({
      isCreateResourceOpen: true,
      newResourceName: "",
      newResourceDescription: "",
    }),
  closeCreateResourceModal: () => set({ isCreateResourceOpen: false }),
  setNewResourceName: (newResourceName) => set({ newResourceName }),
  setNewResourceDescription: (newResourceDescription) =>
    set({ newResourceDescription }),

  handleCreateResource: async () => {
    const { newResourceName, resources } = get()
    if (!newResourceName.trim()) return

    const key = newResourceName
      .toLowerCase()
      .replace(/[^a-z0-9_]+/g, "_")
      .replace(/^_+|_+$/g, "")
    if (resources.includes(key)) {
      toast.error(`Resource "${key}" already exists.`)
      return
    }

    set({
      resources: [...resources, key],
      isCreateResourceOpen: false,
      newResourceName: "",
      newResourceDescription: "",
    })

    try {
      await api.post("/api/permissions", { resource: key })
      toast.success(`Added resource "${key}" for Root IAM.`)
    } catch {
      toast.info(`Added resource "${key}" locally.`)
    }
  },
}))
