/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/utils'

export const PAGE_CONTAINER = 'mx-auto w-full max-w-[90rem] px-4 sm:px-6'

export function PageSection({
  className,
  ...props
}: ComponentProps<'section'>) {
  return (
    <section className={cn(PAGE_CONTAINER, 'py-6', className)} {...props} />
  )
}
