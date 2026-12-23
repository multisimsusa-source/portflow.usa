"use server"

import { revalidatePath, updateTag } from "next/cache"
import { redirect } from "next/navigation"
import { z } from "zod"

import type { ActionState } from "@/lib/actions/admin"
import { requireAdmin } from "@/lib/auth"
import { CATALOG_TAG } from "@/lib/data/public"
import { errorMessage } from "@/lib/errors"
import { parseDollars } from "@/lib/format"
import { createAdminClient } from "@/lib/supabase/admin"
import { createClient } from "@/lib/supabase/server"

/** Owner-only carrier changes. Every change refreshes the public website's carrier cache at once. */

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)

const dollars = (label: string) =>
  z.string().transform((v, ctx) => {
    const cents = parseDollars(v)
    if (cents === null) {
      ctx.addIssue({ code: "custom", message: `Enter the ${label} in dollars.` })
      return z.NEVER
    }
    return cents
  })

const carrierSchema = z.object({
  name: z.string().trim().min(1, "Enter the carrier name.").max(60),
  slug: z.string().trim().max(60),
  line_type: z.string().trim().min(1, "Enter the line type.").max(60),
  validity_days: z.coerce.number({ error: "Enter the days as a number." }).int("Enter whole days.").min(1, "At least 1 day.").max(365, "At most 365 days."),
  delivery_time: z.string().trim().min(1, "Enter the usual delivery time.").max(60),
  default_price: dollars("dealer price"),
  display_price: dollars("website price"),
  fulfilment: z.enum(["automatic", "manual"]),
  // Every PIN filled for this carrier must have this many digits; the database refuses others.
  pin_min_length: z.coerce.number({ error: "Enter the digits as a number." }).int("Enter a whole number.").min(1, "At least 1 digit.").max(20, "At most 20 digits."),
  pin_max_length: z.coerce.number({ error: "Enter the digits as a number." }).int("Enter a whole number.").min(1, "At least 1 digit.").max(20, "At most 20 digits."),
}).refine((d) => d.pin_max_length >= d.pin_min_length, { path: ["pin_max_length"], message: "Must be at least the shortest PIN length." })

/** Ids bound into actions come from the page, but a Server Action is a public endpoint: check the shape first. */
const validId = (value: unknown) => z.uuid().safeParse(value).success
const badId: ActionState = { error: "That carrier no longer exists. Reload the page." }

const typed = (form: FormData) => Object.fromEntries([...form.entries()].filter(([k, v]) => typeof v === "string" && !k.startsWith("$")).map(([k, v]) => [k, String(v)]))

function done(path?: string) {
  updateTag(CATALOG_TAG)
  revalidatePath("/admin/carriers")
  if (path) revalidatePath(path)
}

export async function saveCarrier(id: string | null, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  if (id !== null && !validId(id)) return badId
  const parsed = carrierSchema.safeParse(Object.fromEntries(form))
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {}
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message
    return { fieldErrors, values: typed(form) }
  }
  const d = parsed.data
  const slug = slugify(d.slug || d.name)
  if (!slug) return { fieldErrors: { slug: "Use letters or numbers in the web address." }, values: typed(form) }
  const row = {
    name: d.name,
    slug,
    line_type: d.line_type,
    validity_days: d.validity_days,
    delivery_time: d.delivery_time,
    default_price_cents: d.default_price,
    display_price_cents: d.display_price,
    fulfilment: d.fulfilment,
    pin_min_length: d.pin_min_length,
    pin_max_length: d.pin_max_length,
  }

  const supabase = await createClient()
  if (id) {
    const { error } = await supabase.from("carriers").update(row).eq("id", id)
    if (error) return { error: error.code === "23505" ? "Another carrier already uses this web address." : errorMessage(error), values: typed(form) }
    done(`/admin/carriers/${id}`)
    return { done: "Carrier saved." }
  }

  const { data: last } = await supabase.from("carriers").select("sort").order("sort", { ascending: false }).limit(1).maybeSingle()
  const { data, error } = await supabase
    .from("carriers")
    .insert({ ...row, active: false, sort: (last?.sort ?? 0) + 10 })
    .select("id")
    .single()
  if (error) return { error: error.code === "23505" ? "Another carrier already uses this web address." : errorMessage(error), values: typed(form) }
  done()
  redirect(`/admin/carriers/${data.id}?created=1`)
}

/** Storage deletes need read access the owner's session does not have; callers have already checked the owner. */
const dropLogoFile = (path: string) => createAdminClient().storage.from("carrier-logos").remove([path])

// No SVG: an SVG can carry script, and the bucket is public.
const LOGO_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" }

/** The browser's file type comes from the name; the first bytes say what the file really is. */
function isImageFile(head: Uint8Array, ext: string) {
  const at = (offset: number, bytes: number[]) => bytes.every((b, i) => head[offset + i] === b)
  if (ext === "png") return at(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  if (ext === "jpg") return at(0, [0xff, 0xd8, 0xff])
  return at(0, [0x52, 0x49, 0x46, 0x46]) && at(8, [0x57, 0x45, 0x42, 0x50])
}

export async function uploadLogo(id: string, _: ActionState, form: FormData): Promise<ActionState> {
  await requireAdmin()
  if (!validId(id)) return badId
  const file = form.get("logo")
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image file." }
  const ext = LOGO_TYPES[file.type]
  if (!ext) return { error: "Use a PNG, JPG or WebP image." }
  if (file.size > 1024 * 1024) return { error: "Use an image under 1 MB." }
  if (!isImageFile(new Uint8Array(await file.slice(0, 12).arrayBuffer()), ext))
    return { error: "That file is not a PNG, JPG or WebP image. Export it again as PNG." }

  const supabase = await createClient()
  const { data: carrier } = await supabase.from("carriers").select("logo_path").eq("id", id).single()
  const path = `${id}/${Date.now()}.${ext}`
  const { error } = await supabase.storage.from("carrier-logos").upload(path, file, { contentType: file.type, cacheControl: "31536000" })
  if (error) return { error: "The logo could not be uploaded. Try again." }
  await supabase.from("carriers").update({ logo_path: path }).eq("id", id)
  if (carrier?.logo_path) await dropLogoFile(carrier.logo_path)
  done(`/admin/carriers/${id}`)
  return { done: "Logo updated." }
}

export async function removeLogo(id: string): Promise<ActionState> {
  await requireAdmin()
  if (!validId(id)) return badId
  const supabase = await createClient()
  const { data: carrier } = await supabase.from("carriers").select("logo_path").eq("id", id).single()
  if (!carrier?.logo_path) return { done: "No logo to remove." }
  await supabase.from("carriers").update({ logo_path: null }).eq("id", id)
  await dropLogoFile(carrier.logo_path)
  done(`/admin/carriers/${id}`)
  return { done: "Logo removed. The carrier shows its initials." }
}

export async function setCarrierActive(id: string, active: boolean): Promise<ActionState> {
  await requireAdmin()
  if (!validId(id) || typeof active !== "boolean") return badId
  const supabase = await createClient()
  const { error } = await supabase.from("carriers").update({ active }).eq("id", id)
  if (error) return { error: errorMessage(error) }
  done(`/admin/carriers/${id}`)
  return { done: active ? "Carrier switched on: dealers can order it and the website shows it." : "Carrier switched off: hidden from dealers and the website." }
}

/** Moves a carrier one place up or down in the order dealers and the website see. */
export async function moveCarrier(id: string, direction: -1 | 1): Promise<ActionState> {
  await requireAdmin()
  if (!validId(id) || (direction !== -1 && direction !== 1)) return badId
  const supabase = await createClient()
  const { data } = await supabase.from("carriers").select("id").order("sort").order("name")
  const ids = (data ?? []).map((c) => c.id)
  const from = ids.indexOf(id)
  const to = from + direction
  if (from < 0 || to < 0 || to >= ids.length) return {}
  ;[ids[from], ids[to]] = [ids[to]!, ids[from]!]
  const results = await Promise.all(ids.map((cid, i) => supabase.from("carriers").update({ sort: (i + 1) * 10 }).eq("id", cid)))
  const failed = results.find((r) => r.error)
  if (failed) return { error: errorMessage(failed.error) }
  done()
  return {}
}

