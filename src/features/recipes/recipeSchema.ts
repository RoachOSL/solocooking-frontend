/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { z } from 'zod'
import type { en } from '@/shared/i18n/en'
import { i18n } from '@/shared/i18n/i18n'
import type { CreateRecipeRequest } from '@/shared/lib/api/__generated__/types'
import {
  createRecipeIngredientRequestSchema,
  createRecipeRequestSchema,
  createRecipeSectionRequestSchema,
} from '@/shared/lib/api/__generated__/zod'

const recipe = createRecipeRequestSchema.shape
const section = createRecipeSectionRequestSchema.shape
const ingredient = createRecipeIngredientRequestSchema.shape
const imageUrlContract = recipe.imageUrl.unwrap().unwrap()

export const RECIPE_MAX_LENGTHS = {
  name: recipe.name.maxLength ?? undefined,
  imageUrl: imageUrlContract.maxLength ?? undefined,
  description: recipe.description.maxLength ?? undefined,
  sectionName: section.name.maxLength ?? undefined,
  note: ingredient.note.unwrap().maxLength ?? undefined,
}

export const EMPTY_INGREDIENT = {
  ingredientId: '',
  amount: '',
  unit: '',
  note: '',
}
export const EMPTY_SECTION = { name: '', ingredients: [EMPTY_INGREDIENT] }

function translated(key: keyof typeof en.recipeForm.errors) {
  return { error: () => i18n.t(`recipeForm.errors.${key}`) }
}

const ingredientSchema = z.object({
  ingredientId: z.string().min(1, translated('ingredientMissing')),
  amount: z
    .string()
    .min(1, translated('amountMissing'))
    .refine((value) => Number(value) > 0, translated('amountNotPositive')),
  unit: ingredient.unit.trim().min(1, translated('unitMissing')),
  note: ingredient.note,
})

const sectionSchema = z.object({
  name: section.name.trim().min(1, translated('sectionNameMissing')),
  ingredients: z
    .array(ingredientSchema)
    .min(1, translated('ingredientsMissing')),
})

export const recipeSchema = z.object({
  name: recipe.name.trim().min(1, translated('nameMissing')),
  imageUrl: z
    .string()
    .trim()
    .superRefine((value, ctx) => {
      if (!value) return
      const result = imageUrlContract.safeParse(value)
      if (result.success) return
      for (const issue of result.error.issues) {
        ctx.addIssue({
          ...issue,
          path: [],
          message:
            issue.code === 'invalid_format'
              ? i18n.t('recipeForm.errors.imageUrlInvalid')
              : issue.message,
        })
      }
    })
    .transform((value) => value || undefined),
  description: recipe.description
    .trim()
    .min(1, translated('descriptionMissing')),
  sections: z.array(sectionSchema).min(1, translated('sectionsMissing')),
})

export type RecipeFormInput = z.input<typeof recipeSchema>
export type RecipeFormValues = z.output<typeof recipeSchema>

export function toCreateRequest(values: RecipeFormValues): CreateRecipeRequest {
  return {
    name: values.name.trim(),
    imageUrl: values.imageUrl?.trim() || undefined,
    description: values.description.trim(),
    sections: values.sections.map((section) => ({
      name: section.name.trim(),
      ingredients: section.ingredients.map((ingredient) => ({
        ingredientId: ingredient.ingredientId,
        amount: Number(ingredient.amount),
        unit: ingredient.unit,
        note: ingredient.note?.trim() ? ingredient.note.trim() : undefined,
      })),
    })),
  }
}
