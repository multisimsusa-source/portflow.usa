import { requireStaff } from "@/lib/auth"

export default async function ConsoleLayout({ children }: { children: React.ReactNode }) {
  await requireStaff()
  return children
}
