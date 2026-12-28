/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import * as React from 'react'
import { Slot } from 'radix-ui'

import { cn } from '@/shared/lib/utils'

function Badge({
  className,
  asChild = false,
  ...props
}: React.ComponentProps<'span'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp
      data-slot="badge"
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium whitespace-nowrap text-primary-foreground',
        className,
      )}
      {...props}
    />
  )
}

export { Badge }
