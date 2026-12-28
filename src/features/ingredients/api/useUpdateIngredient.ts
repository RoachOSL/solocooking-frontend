/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useMutation } from '@tanstack/react-query'
import { updateIngredientMutationOptions } from '@/shared/lib/api/__generated__/hooks'
import { useInvalidateIngredients } from '@/shared/lib/ingredients/useInvalidateIngredients'

export function useUpdateIngredient() {
  const invalidate = useInvalidateIngredients()
  return useMutation({
    ...updateIngredientMutationOptions(),
    meta: { successMessage: 'ingredientUpdated', toastError: false },
    onSuccess: invalidate,
  })
}
