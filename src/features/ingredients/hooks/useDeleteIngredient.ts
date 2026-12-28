/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useMutation, useQueryClient, type Query } from '@tanstack/react-query'
import { deleteIngredientMutationOptions } from '@/shared/lib/api/__generated__/hooks'
import type { IngredientDTO } from '@/shared/lib/api/__generated__/types'
import {
  isIngredientList,
  useInvalidateIngredients,
} from '@/shared/lib/ingredients/useInvalidateIngredients'

type IngredientListData = { content: IngredientDTO[] }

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
