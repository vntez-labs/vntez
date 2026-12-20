"use client"

type FieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  inputClass: string
  type?: string
  placeholder?: string
  required?: boolean
}

export function InquiryInput({
  id,
  label,
  value,
  onChange,
  inputClass,
  type = "text",
  placeholder,
  required = false,
}: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-foreground" htmlFor={id}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        required={required}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  )
}

export function InquirySelect({
  id,
  label,
  value,
  onChange,
  inputClass,
  options,
}: Omit<FieldProps, "type" | "placeholder" | "required"> & {
  options: { value: string; label: string }[]
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-medium text-foreground" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={inputClass}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  )
}
