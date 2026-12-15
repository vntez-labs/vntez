import { Checkbox } from "@workspace/ui/components/checkbox"

export function PermissionCheckbox({
  checked,
  label,
  onCheckedChange,
  disabled = false,
}: {
  checked: boolean
  label: string
  onCheckedChange: () => void
  disabled?: boolean
}) {
  return (
    <Checkbox
      checked={checked}
      disabled={disabled}
      aria-label={label}
      onCheckedChange={onCheckedChange}
      className="size-5 rounded-[3px] shadow-none hover:border-primary"
    />
  )
}
