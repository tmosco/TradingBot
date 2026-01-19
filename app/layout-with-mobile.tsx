"use client"

import type { ReactNode } from "react"
import { BottomNav } from "@/components/bottom-nav"
import { LayoutWrapper } from "@/components/layout-wrapper"

interface LayoutWithMobileProps {
  children: ReactNode
}

export function LayoutWithMobile({ children }: LayoutWithMobileProps) {
  return (
    <LayoutWrapper>
      {children}
      <BottomNav />
    </LayoutWrapper>
  )
}
