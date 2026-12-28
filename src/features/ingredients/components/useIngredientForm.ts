/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toAppError } from '@/shared/lib/api/errors'
import type {
  CreateIngredientRequest,
  IngredientDTO,
} from '@/shared/lib/api/__generated__/types'
import { createIngredientRequestSchema } from '@/shared/lib/api/__generated__/zod'
import { normalizeName } from '@/shared/lib/ingredients/normalizeName'
import { useCreateIngredient } from '@/shared/lib/ingredients/useCreateIngredient'
import { useDeleteIngredient } from '../api/useDeleteIngredient'
import { useUpdateIngredient } from '../api/useUpdateIngredient'

interface IngredientFormOptions {
  ingredient?: IngredientDTO
  initialName: string
  onClose: () => void
}

export function useIngredientForm({
  ingredient,
  initialName,
  onClose,
}: IngredientFormOptions) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CreateIngredientRequest>({
    resolver: zodResolver(createIngredientRequestSchema),
    defaultValues: { name: ingredient?.name ?? initialName },
  })
  const name = useWatch({ control, name: 'name' })
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)

  const create = useCreateIngredient()
  const update = useUpdateIngredient()
  const remove = useDeleteIngredient()

  useEffect(() => {
    return () => {
      if (photoUrl) {
        URL.revokeObjectURL(photoUrl)
      }
    }
  }, [photoUrl])

  const normalizedName = normalizeName(name)
  const isSaving = create.isPending || update.isPending
  const isUnchanged = normalizedName === ingredient?.name
  const canSave = normalizedName !== '' && !isUnchanged && !isSaving

  function showServerError(error: Error) {
    const { message, fieldErrors } = toAppError(error)
    if (fieldErrors?.name) {
      setError('name', { message: fieldErrors.name })
    } else {
      setError('root', { message })
    }
  }

  function saveIngredient() {
    if (!canSave) {
      return
    }
    const body = { name: normalizedName }
    const callbacks = { onSuccess: onClose, onError: showServerError }
    if (ingredient) {
      update.mutate({ path: { ingredientId: ingredient.id }, body }, callbacks)
    } else {
      create.mutate({ body }, callbacks)
    }
  }

  function deleteIngredient() {
    if (!ingredient) {
      return
    }
    if (!isConfirmingDelete) {
      setIsConfirmingDelete(true)
      return
    }
    remove.mutate({ path: { ingredientId: ingredient.id } })
    onClose()
  }

  return {
    register,
    errors,
    savedName: normalizedName !== name ? normalizedName : '',
    photoUrl,
    changePhoto: (photo: File | undefined) =>
      setPhotoUrl(photo ? URL.createObjectURL(photo) : null),
    isSaving,
    canSave,
    isConfirmingDelete,
    submit: handleSubmit(saveIngredient),
    deleteIngredient,
  }
}
