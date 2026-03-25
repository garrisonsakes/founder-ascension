'use client'

import dynamic from 'next/dynamic'
import type { ReactNode } from 'react'

const CustomCursor = dynamic(() => import('@/components/ui/CustomCursor'), { ssr: false })

export default function ClientProviders({ children }: { children: ReactNode }) {
  return (
    <>
      <CustomCursor />
      <div id="main-content">{children}</div>
    </>
  )
}
