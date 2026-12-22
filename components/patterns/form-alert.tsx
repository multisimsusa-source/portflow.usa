import { Banner } from "@astryxdesign/core/Banner"

/** A form-level message: a problem with the whole submission, or a confirmation. */
export function FormAlert({ tone = "error", children }: { tone?: "error" | "success"; children: React.ReactNode }) {
  return (
    <span role={tone === "error" ? "alert" : "status"} className="contents">
      <Banner status={tone} title={children} collapsible={false} />
    </span>
  )
}
