/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/utils'

function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={cn('rounded-md bg-muted motion-safe:animate-pulse', className)}
      {...props}
    />
  )
}

export { Skeleton }
