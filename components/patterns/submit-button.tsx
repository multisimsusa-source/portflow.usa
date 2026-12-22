"use client"

import { useFormStatus } from "react-dom"
import { Button } from "@astryxdesign/core/Button"

type Props = {
  children: string
  /** Shown while the action runs, for example "Saving". */
  pendingLabel?: string
  variant?: "primary" | "secondary" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg"
  width?: string | number
  disabled?: boolean
}

/** A form's submit button that shows it is working and cannot be pressed twice. */
export function SubmitButton({ children, pendingLabel, variant = "primary", size, width, disabled }: Props) {
  const { pending } = useFormStatus()
  return (
    <Button
      type="submit"
      variant={variant}
      size={size}
      width={width}
      isLoading={pending}
      isDisabled={disabled}
      label={pending ? (pendingLabel ?? children) : children}
    />
  )
}
