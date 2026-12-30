import { Text } from "@astryxdesign/core/Text"
import { HStack } from "@astryxdesign/core/HStack"

import { plural } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * One delivered line, drawn out in three sheets as it scrolls in: the number, then what opens
 * it, then where and until when. Made-up values (555-01xx is reserved for fiction).
 */
export function ExampleLine({ carrierName, validityDays }: { carrierName: string; validityDays: number }) {
  return (
    <div className="in-cp-sheets">
      <div className="in-cp-sheet">
        <div className="surface-carrier rounded-3xl p-5 md:p-8">
          <HStack gap={3} justify="between" vAlign="center" wrap="wrap" className="pb-8 md:pb-14">
            <Text weight="semibold" className="text-lg md:text-xl">{carrierName}</Text>
            <Text weight="medium" className="text-sm">Example, not a real number</Text>
          </HStack>
          <dl>
            <Field label="Phone number" valueClass="in-cp-phone">
              (212) 555-0147
            </Field>
          </dl>
        </div>
      </div>
      <div className="in-cp-sheet">
        <dl className="in-cp-sheet-back flex flex-wrap gap-x-12 gap-y-5 rounded-3xl px-5 pt-12 pb-6 md:px-8 md:pt-14 md:pb-8">
          <Field label="Account number" valueClass="in-cp-code">
            4471 0923
          </Field>
          <Field label="PIN" valueClass="in-cp-code">
            8215
          </Field>
        </dl>
      </div>
      <div className="in-cp-sheet">
        <dl className="in-cp-sheet-back is-last flex flex-wrap gap-x-10 gap-y-5 rounded-3xl px-5 pt-12 pb-6 md:px-8">
          <Field label="Zip code" valueClass="text-xl">
            10001
          </Field>
          <Field label="Area code" valueClass="text-xl">
            212
          </Field>
          <Field label="Valid until" valueClass="text-xl" isWords>
            {plural(validityDays, "day")} after delivery
          </Field>
        </dl>
      </div>
    </div>
  )
}

function Field({ label, valueClass, isWords = false, children }: { label: string; valueClass: string; isWords?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <dt>
        <Text type="supporting">{label}</Text>
      </dt>
      <dd className={cn("pt-1", !isWords && "num", valueClass)}>{children}</dd>
    </div>
  )
}
