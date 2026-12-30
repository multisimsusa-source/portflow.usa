import { PageTransition } from "@/components/patterns/page-transition"

export default function ConsoleTemplate({ children }: { children: React.ReactNode }) {
  return <PageTransition name="settle">{children}</PageTransition>
}
