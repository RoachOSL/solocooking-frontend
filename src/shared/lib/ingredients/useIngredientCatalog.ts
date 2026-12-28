/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import {
  keepPreviousData,
  useQuery,
  type UseQueryOptions,
} from '@tanstack/react-query'
import {
  getIngredientsQueryOptions,
  searchIngredientsQueryOptions,
} from '@/shared/lib/api/__generated__/hooks'
import type { PageResponseIngredientDTO } from '@/shared/lib/api/__generated__/types'

type CatalogParams = { page?: number; size?: number }

const KEEP_LIST_ON_SCREEN = { placeholderData: keepPreviousData }

// One observer: browse when the term is empty, search otherwise — one active
// request, and keepPreviousData bridges the switch without a skeleton flash.
export function useIngredientCatalog(term: string, params: CatalogParams = {}) {
  const trimmed = term.trim()
  // The two generated builders carry different query-key types; unify them so a
  // single observer can hold either. Same data shape, so the key is opaque here.
  const options = (
    trimmed
      ? searchIngredientsQueryOptions({ query: { name: trimmed, ...params } })
      : getIngredientsQueryOptions({ query: params })
  ) as UseQueryOptions<PageResponseIngredientDTO>
  return useQuery({ ...options, ...KEEP_LIST_ON_SCREEN })
}
