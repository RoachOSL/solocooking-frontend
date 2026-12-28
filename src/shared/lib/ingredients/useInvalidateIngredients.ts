/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useQueryClient, type QueryKey } from '@tanstack/react-query'
import {
  getIngredientsQueryKey,
  searchIngredientsQueryKey,
} from '@/shared/lib/api/__generated__/hooks'

const [BROWSE_KEY] = getIngredientsQueryKey()
const [SEARCH_KEY] = searchIngredientsQueryKey({ query: { name: '' } })

// Any write stales the catalog across every page and term. Matching on the
// generated `url` covers both endpoints without restating each key's params.
export function isIngredientList(queryKey: QueryKey) {
  const { url } = queryKey[0] as { url?: string }
  return url === BROWSE_KEY.url || url === SEARCH_KEY.url
}

export function useInvalidateIngredients() {
  const queryClient = useQueryClient()
  return () =>
    queryClient.invalidateQueries({
      predicate: (query) => isIngredientList(query.queryKey),
    })
}
