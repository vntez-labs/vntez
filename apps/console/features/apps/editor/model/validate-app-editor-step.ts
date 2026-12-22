import type { AppIdAvailabilityStatus } from "./use-app-id-availability"

export function validateAppEditorStepOne(
  name: string,
  id: string,
  avatarUrl: string,
  isEdit: boolean,
  idStatus: AppIdAvailabilityStatus
): string | null {
  if (!name.trim()) return "Application name is required."
  if (!id.trim()) return "Application ID (slug) is required."
  if (!avatarUrl.trim()) return "Application logo is required."
  if (!isEdit && idStatus !== "available") {
    return idStatus === "taken"
      ? "Application identifier already exists. Choose another ID."
      : "Wait for the application ID check to finish."
  }
  return null
}
