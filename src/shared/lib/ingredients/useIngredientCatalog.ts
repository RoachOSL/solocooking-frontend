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
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { normalizeName } from './normalizeName'

interface CatalogParams {
  page?: number
  size?: number
}

export function useIngredientCatalog(term: string, params: CatalogParams = {}) {
  const searchedTerm = useDebouncedValue(term).trim()
  const options = (
    searchedTerm
      ? searchIngredientsQueryOptions({
          query: { name: searchedTerm, ...params },
        })
      : getIngredientsQueryOptions({ query: params })
  ) as UseQueryOptions<PageResponseIngredientDTO>
  const catalog = useQuery({ ...options, placeholderData: keepPreviousData })

  const normalizedName = normalizeName(term)
  const isSearchSettled =
    normalizeName(searchedTerm) === normalizedName &&
    catalog.isSuccess &&
    !catalog.isFetching
  const isNameInCatalog = catalog.data?.content.some(
    (ingredient) => ingredient.name === normalizedName,
  )
  const canAdd = normalizedName !== '' && isSearchSettled && !isNameInCatalog

  return { catalog, searchedTerm, normalizedName, canAdd }
}
