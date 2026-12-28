/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useBlocker, useNavigate } from '@tanstack/react-router'
import { useFieldArray, useForm, type FieldPath } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { toAppError } from '@/shared/lib/api/errors'
import { useCreateRecipe } from '../api/useCreateRecipe'
import {
  EMPTY_SECTION,
  recipeSchema,
  toCreateRequest,
  type RecipeFormInput,
  type RecipeFormValues,
} from '../recipeSchema'

function toFieldPath(serverKey: string) {
  return serverKey.replace(/\[(\d+)\]/g, '.$1') as FieldPath<RecipeFormInput>
}

export function useRecipeForm() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const create = useCreateRecipe()
  const {
    register,
    control,
    handleSubmit,
    setError,
    getValues,
    formState: { errors },
  } = useForm<RecipeFormInput, unknown, RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: {
      name: '',
      imageUrl: '',
      description: '',
      sections: [EMPTY_SECTION],
    },
  })
  const sections = useFieldArray({ control, name: 'sections' })

  useBlocker({
    shouldBlockFn: () => create.isPending,
    enableBeforeUnload: () => create.isPending,
  })

  function showServerError(error: Error) {
    const { status, message, fieldErrors } = toAppError(error)
    if (status === 404) {
      setError('root', {
        message: t('recipeForm.errors.ingredientGone'),
      })
      return
    }
    if (!fieldErrors) {
      setError('root', { message })
      return
    }
    const messagesWithoutField: string[] = []
    for (const [serverKey, fieldMessage] of Object.entries(fieldErrors)) {
      const path = toFieldPath(serverKey)
      if (getValues(path) === undefined) {
        messagesWithoutField.push(fieldMessage)
      } else {
        setError(path, { message: fieldMessage })
      }
    }
    if (messagesWithoutField.length > 0) {
      setError('root', { message: messagesWithoutField.join(' ') })
    }
  }

  function saveRecipe(values: RecipeFormValues) {
    create.mutate(
      { body: toCreateRequest(values) },
      {
        onSuccess: () => navigate({ to: '/recipes', ignoreBlocker: true }),
        onError: showServerError,
      },
    )
  }

  return {
    register,
    control,
    errors,
    sections,
    isSaving: create.isPending,
    submit: handleSubmit(saveRecipe),
    cancel: () => navigate({ to: '/recipes' }),
  }
}
