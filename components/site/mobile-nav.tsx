"use client"

import { useState } from "react"
import { Button } from "@astryxdesign/core/Button"
import { Drawer } from "@astryxdesign/core/Drawer"
import { Link } from "@astryxdesign/core/Link"
import { VStack } from "@astryxdesign/core/VStack"
import { MenuIcon } from "lucide-react"

import { siteNav } from "@/lib/site"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <>
      <Button variant="ghost" isIconOnly icon={<MenuIcon aria-hidden className="size-5" />} label="Open menu" onClick={() => setOpen(true)} />
      <Drawer isOpen={open} onOpenChange={setOpen} label="Menu" side="end" width={360} padding={5}>
        <VStack gap={6} className="pt-8">
          <nav aria-label="Mobile">
            <ul className="flex flex-col">
              {siteNav.map((item) => (
                <li key={item.href} className="border-b">
                  <Link href={item.href} onClick={close} color="primary" weight="medium" size="base" className="flex min-h-12 items-center py-3">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <VStack gap={2}>
            <Button href="/request-access" onClick={close} variant="primary" width="100%" label="Become a dealer" />
            <Button href="/login" onClick={close} variant="secondary" width="100%" label="Portal login" />
          </VStack>
        </VStack>
      </Drawer>
    </>
  )
}
