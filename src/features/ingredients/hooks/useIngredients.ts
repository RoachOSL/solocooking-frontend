/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type Query,
  type QueryKey,
  type UseQueryOptions,
} from '@tanstack/react-query'
import {
  createIngredientMutationOptions,
  deleteIngredientMutationOptions,
  getIngredientsQueryKey,
  getIngredientsQueryOptions,
  searchIngredientsQueryKey,
  searchIngredientsQueryOptions,
  updateIngredientMutationOptions,
} from '@/shared/lib/api/__generated__/hooks'
import type {
  IngredientDTO,
  PageResponseIngredientDTO,
} from '@/shared/lib/api/__generated__/types'

type IngredientListData = { content: IngredientDTO[] }
type CatalogParams = { page?: number; size?: number }

const [BROWSE_KEY] = getIngredientsQueryKey()
const [SEARCH_KEY] = searchIngredientsQueryKey({ query: { name: '' } })

// Any write stales the catalog across every page and term. Matching on the
// generated `url` covers both endpoints without restating each key's params.
function isIngredientList(queryKey: QueryKey) {
  const { url } = queryKey[0] as { url?: string }
  return url === BROWSE_KEY.url || url === SEARCH_KEY.url
}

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

function useInvalidateIngredients() {
  const queryClient = useQueryClient()
  return () =>
    queryClient.invalidateQueries({
      predicate: (query) => isIngredientList(query.queryKey),
    })
}

export function useCreateIngredient() {
  const invalidate = useInvalidateIngredients()
  return useMutation({
    ...createIngredientMutationOptions(),
    // Form shows the error inline, so suppress the global error toast.
    meta: { successMessage: 'Ingredient added', toastError: false },
    onSuccess: invalidate,
  })
}

export function useUpdateIngredient() {
  const invalidate = useInvalidateIngredients()
  return useMutation({
    ...updateIngredientMutationOptions(),
    meta: { successMessage: 'Ingredient updated', toastError: false },
    onSuccess: invalidate,
  })
}

export function useDeleteIngredient() {
  const queryClient = useQueryClient()
  const invalidate = useInvalidateIngredients()
  const listFilter = {
    predicate: (query: Query) => isIngredientList(query.queryKey),
  }
  return useMutation({
    ...deleteIngredientMutationOptions(),
    meta: { successMessage: 'Ingredient deleted' },
    // Optimistically drop the row; onError restores the snapshot if the server
    // refuses (e.g. the ingredient is used by a recipe).
    onMutate: async (variables) => {
      const { ingredientId } = variables.path
      await queryClient.cancelQueries(listFilter)
      const snapshots =
        queryClient.getQueriesData<IngredientListData>(listFilter)
      for (const [key, data] of snapshots) {
        if (!data) {
          continue
        }
        queryClient.setQueryData<IngredientListData>(key, {
          ...data,
          content: data.content.filter((item) => item.id !== ingredientId),
        })
      }
      return { snapshots }
    },
    onError: (_error, _variables, context) => {
      context?.snapshots.forEach(([key, data]) => {
        queryClient.setQueryData(key, data)
      })
    },
    onSettled: invalidate,
  })
}
