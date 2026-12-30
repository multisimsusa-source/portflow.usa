import { PageTransition } from "@/components/patterns/page-transition"

export default function SiteTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition name="curtain">{children}</PageTransition>
}
