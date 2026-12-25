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
      className="size-[18px] cursor-pointer rounded-[5px] border-border/90 shadow-none transition-all duration-150 hover:border-primary hover:bg-primary/5 data-[state=checked]:border-primary data-[state=checked]:bg-primary disabled:cursor-not-allowed"
    />
  )
}
