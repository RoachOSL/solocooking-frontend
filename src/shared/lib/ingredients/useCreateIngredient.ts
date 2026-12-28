/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useMutation } from '@tanstack/react-query'
import { createIngredientMutationOptions } from '@/shared/lib/api/__generated__/hooks'
import { useInvalidateIngredients } from './useInvalidateIngredients'

export function useCreateIngredient() {
  const invalidate = useInvalidateIngredients()
  return useMutation({
    ...createIngredientMutationOptions(),
    // Form shows the error inline, so suppress the global error toast.
    meta: { successMessage: 'Ingredient added', toastError: false },
    onSuccess: invalidate,
  })
}
