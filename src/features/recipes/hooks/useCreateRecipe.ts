/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from '@tanstack/react-query'
import { createRecipeMutation } from '@/shared/lib/api/__generated__/@tanstack/react-query.gen'

// A new recipe stales the list across every page. Matching on the generated
// `_id` covers it without restating the key's params — same trick as
// `isIngredientList`.
function isRecipeList(queryKey: QueryKey) {
  const { _id: id } = queryKey[0] as { _id?: string }
  return id === 'getRecipes'
}

export function useCreateRecipe() {
  const queryClient = useQueryClient()
  return useMutation({
    ...createRecipeMutation(),
    // The form renders the error inline and stays open, so suppress the global
    // error toast; the success rides the MutationCache so it lands even if the
    // page has navigated away.
    meta: { successMessage: 'Recipe added', toastError: false },
    onSuccess: () =>
      queryClient.invalidateQueries({
        predicate: (query) => isRecipeList(query.queryKey),
      }),
  })
}
