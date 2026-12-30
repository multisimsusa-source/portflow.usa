"use client"

import { Icon, type IconProps } from "@astryxdesign/core/Icon"
import { ArrowDownIcon, ArrowLeftIcon, ArrowRightIcon, ArrowUpIcon, CalendarDaysIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, FileSpreadsheetIcon, LayersIcon, LockIcon, MailIcon, MapPinIcon, MessageCircleIcon, PlusIcon, RotateCcwIcon, SmartphoneIcon, TagIcon, WalletIcon, ZapIcon } from "lucide-react"

/*
 * Portflow's lucide glyphs by name, so a Server Component can render one through Astryx Icon:
 * a component reference cannot cross into a Client Component as a prop, a name can.
 * Add a glyph here when a server-rendered screen needs one.
 */
const glyphs = {
  arrowDown: ArrowDownIcon,
  arrowLeft: ArrowLeftIcon,
  arrowRight: ArrowRightIcon,
  arrowUp: ArrowUpIcon,
  calendar: CalendarDaysIcon,
  check: CheckIcon,
  chevronLeft: ChevronLeftIcon,
  chevronRight: ChevronRightIcon,
  export: FileSpreadsheetIcon,
  layers: LayersIcon,
  lock: LockIcon,
  mail: MailIcon,
  mapPin: MapPinIcon,
  phone: SmartphoneIcon,
  plus: PlusIcon,
  refund: RotateCcwIcon,
  tag: TagIcon,
  wallet: WalletIcon,
  whatsapp: MessageCircleIcon,
  zap: ZapIcon,
} as const

export type GlyphName = keyof typeof glyphs

/** An Astryx `Icon` drawing one of Portflow's lucide glyphs; safe to use from Server Components. */
export function Glyph({ name, ...props }: Omit<IconProps, "icon"> & { name: GlyphName }) {
  return <Icon icon={glyphs[name]} {...props} />
}
