/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useMutation, useQueryClient } from '@tanstack/react-query'
import {
  createRecipeMutationOptions,
  getRecipesQueryKey,
} from '@/shared/lib/api/__generated__/hooks'

export function useCreateRecipe() {
  const queryClient = useQueryClient()
  return useMutation({
    ...createRecipeMutationOptions(),
    meta: { successMessage: 'recipeAdded', toastError: false },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: getRecipesQueryKey() }),
  })
}
