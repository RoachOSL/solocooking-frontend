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
    // The form renders the error inline and stays open, so suppress the global
    // error toast; the success rides the MutationCache so it lands even if the
    // page has navigated away.
    meta: { successMessage: 'Recipe added', toastError: false },
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: getRecipesQueryKey() }),
  })
}
