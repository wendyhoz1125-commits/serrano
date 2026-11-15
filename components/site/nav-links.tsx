"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

import { navItems } from "@/lib/nav"
import { cn } from "@/lib/utils"

export function NavLinks({
  className,
  linkClassName,
  activeClassName,
}: {
  className?: string
  linkClassName?: string
  activeClassName?: string
}) {
  const pathname = usePathname()
  return (
    <nav aria-label="Principal" className={className}>
      {navItems.map((item) => {
        const active =
          pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
              active && "bg-accent text-accent-foreground",
              linkClassName,
              active && activeClassName
            )}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
