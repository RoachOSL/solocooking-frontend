/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { getRecipesQueryOptions } from '@/shared/lib/api/__generated__/hooks'

export function useRecipes(params: { page: number; size: number }) {
  return useQuery({
    ...getRecipesQueryOptions({ query: params }),
    placeholderData: keepPreviousData,
  })
}
