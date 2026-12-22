import { Text } from "@astryxdesign/core/Text"

import { cn } from "@/lib/utils"

/** One cell of a facts grid (`<dl>` with `gap-px bg-border`). Values are mono unless `sans`; `live` marks waiting work. */
export function Stat({ label, value, sub, sans, tone }: { label: string; value: string; sub?: string; sans?: boolean; tone?: "live" }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-4 py-3.5">
      <dt>
        <Text type="supporting">{label}</Text>
      </dt>
      <dd>
        <Text weight="semibold" color={tone === "live" ? "inherit" : "primary"} className={cn(!sans && "num", tone === "live" && "text-live-ink")}>
          {value}
        </Text>
      </dd>
      {sub && (
        <dd>
          <Text type="supporting">{sub}</Text>
        </dd>
      )}
    </div>
  )
}
