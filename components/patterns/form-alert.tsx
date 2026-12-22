import { CircleAlert, CircleCheck } from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"

/** A form-level message: a problem with the whole submission, or a confirmation. */
export function FormAlert({ tone = "error", children }: { tone?: "error" | "success"; children: React.ReactNode }) {
  const Icon = tone === "error" ? CircleAlert : CircleCheck
  return (
    <Alert
      role={tone === "error" ? "alert" : "status"}
      className={tone === "error" ? "border-destructive/30 bg-danger-soft text-danger-ink" : "border-success/30 bg-success-soft text-success-ink"}
    >
      <Icon />
      <AlertDescription className="text-current">{children}</AlertDescription>
    </Alert>
  )
}
