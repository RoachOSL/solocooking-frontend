/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useQuery } from '@tanstack/react-query'
import { getRecipesQueryOptions } from '@/shared/lib/api/__generated__/hooks'

type GetRecipesOptions = NonNullable<
  Parameters<typeof getRecipesQueryOptions>[0]
>

export type GetRecipesParams = NonNullable<GetRecipesOptions['query']>

export function useRecipes(params: GetRecipesParams = {}) {
  return useQuery(getRecipesQueryOptions({ query: params }))
}
