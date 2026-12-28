/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { MutationCache, QueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { en } from '@/shared/i18n/en'
import { i18n } from '@/shared/i18n/i18n'
import './client'

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      successMessage?: keyof typeof en.success
      toastError?: boolean
    }
  }
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if (mutation.meta?.toastError === false) {
          return
        }
        toast.error(error.message)
      },
      onSuccess: (_data, _variables, _context, mutation) => {
        const message = mutation.meta?.successMessage
        if (message) {
          toast.success(i18n.t(`success.${message}`))
        }
      },
    }),
  })
}

export const queryClient = createQueryClient()
