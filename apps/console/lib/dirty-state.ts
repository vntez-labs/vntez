"use client"

import { useCallback, useMemo, useRef, useState } from "react"

/**
 * Recursively canonicalizes any JSON-compatible value so object property order,
 * `undefined` properties, and equivalent representations compare identically.
 */
export function canonicalizeValue(value: unknown): unknown {
  if (value === undefined || value === null) return null
  if (value instanceof Set) {
    return Array.from(value).map(canonicalizeValue).sort((a, b) =>
      String(a).localeCompare(String(b))
    )
  }
  if (Array.isArray(value)) {
    return value.map(canonicalizeValue)
  }
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
    const out: Record<string, unknown> = {}
    for (const [k, v] of entries) {
      out[k] = canonicalizeValue(v)
    }
    return out
  }
  return value
}

export function isDeepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(canonicalizeValue(a)) === JSON.stringify(canonicalizeValue(b))
}

export function normalizeNullableString(value: string | null | undefined): string | null {
  if (value === null || value === undefined) return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

export interface UseDirtyDraftOptions<T> {
  initialValue: T
  normalize?: (value: T) => unknown
}

export function useDirtyDraft<T>({
  initialValue,
  normalize,
}: UseDirtyDraftOptions<T>) {
  const [snapshot, setSnapshot] = useState<T>(initialValue)
  const [draft, setDraft] = useState<T>(initialValue)
  const [isSaving, setIsSaving] = useState(false)

  const draftRef = useRef(draft)
  draftRef.current = draft
  const snapshotRef = useRef(snapshot)
  snapshotRef.current = snapshot

  const normalizeFn = useCallback(
    (val: T) => (normalize ? normalize(val) : val),
    [normalize]
  )

  const isDirty = useMemo(
    () => !isDeepEqual(normalizeFn(draft), normalizeFn(snapshot)),
    [draft, snapshot, normalizeFn]
  )

  const updateDraft = useCallback((updater: T | ((prev: T) => T)) => {
    setDraft((prev) =>
      typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater
    )
  }, [])

  const discard = useCallback(() => {
    setDraft(snapshotRef.current)
  }, [])

  /**
   * Syncs a freshly fetched server snapshot.
   * Never overwrites an unsaved draft unless `force` is true (e.g. switching entity ID).
   */
  const syncSnapshot = useCallback(
    (nextSnapshot: T, force = false) => {
      const currentlyDirty = !isDeepEqual(
        normalizeFn(draftRef.current),
        normalizeFn(snapshotRef.current)
      )
      setSnapshot(nextSnapshot)
      if (force || !currentlyDirty) {
        setDraft(nextSnapshot)
      }
    },
    [normalizeFn]
  )

  /**
   * Executes a save request while protecting edits made in-flight.
   * If the user edits the draft while the request is in flight, those newer
   * changes are preserved and `isDirty` stays accurately derived.
   */
  const save = useCallback(
    async (persistFn: (payload: T) => Promise<T>): Promise<boolean> => {
      const submittedDraft = draftRef.current
      const submittedNormalized = normalizeFn(submittedDraft)
      setIsSaving(true)
      try {
        const persisted = await persistFn(submittedDraft)
        setSnapshot(persisted)
        const editedWhileInFlight = !isDeepEqual(
          normalizeFn(draftRef.current),
          submittedNormalized
        )
        if (!editedWhileInFlight) {
          setDraft(persisted)
        }
        return true
      } catch {
        return false
      } finally {
        setIsSaving(false)
      }
    },
    [normalizeFn]
  )

  return {
    snapshot,
    draft,
    isDirty,
    isSaving,
    updateDraft,
    discard,
    syncSnapshot,
    save,
  }
}
