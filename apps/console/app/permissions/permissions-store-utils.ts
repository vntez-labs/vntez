import { isDeepEqual } from "@/lib/dirty-state"

export function computeDirtyRoleIds(
  persisted: Record<string, Set<string>>,
  draft: Record<string, Set<string>>
): Set<string> {
  const dirty = new Set<string>()
  const roleIds = new Set([...Object.keys(persisted), ...Object.keys(draft)])
  for (const id of roleIds) {
    const a = persisted[id] || new Set<string>()
    const b = draft[id] || new Set<string>()
    if (!isDeepEqual(a, b)) dirty.add(id)
  }
  return dirty
}
