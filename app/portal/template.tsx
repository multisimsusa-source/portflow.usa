import { PageTransition } from "@/components/patterns/page-transition"

export default function PortalTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition name="settle">{children}</PageTransition>
}
