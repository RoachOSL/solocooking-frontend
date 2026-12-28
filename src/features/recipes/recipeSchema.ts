/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { z } from 'zod'
import type { CreateRecipeRequest } from '@/shared/lib/api/__generated__/types'
import {
  createRecipeIngredientRequestSchema,
  createRecipeRequestSchema,
  createRecipeSectionRequestSchema,
} from '@/shared/lib/api/__generated__/zod'

// Limits come from the generated schema; the form only layers UX rules on top.
// Where the contract allows an empty required string (minLength 0), the form
// still asks for non-empty — a nameless recipe is meaningless input.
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

const ingredientSchema = z.object({
  ingredientId: z.string().min(1, 'Pick an ingredient'),
  amount: z
    .string()
    .min(1, 'Amount is required')
    .refine((value) => Number(value) > 0, 'Amount must be greater than 0'),
  unit: ingredient.unit.trim().min(1, 'Unit is required'),
  note: ingredient.note,
})

const sectionSchema = z.object({
  name: section.name.trim().min(1, 'Section name is required'),
  ingredients: z.array(ingredientSchema).min(1, 'Add at least one ingredient'),
})

export const recipeSchema = z.object({
  name: recipe.name.trim().min(1, 'Name is required'),
  // The input always hands back a string, so blank has to mean "no image" — run
  // the contract checks only when something was typed. The spec carries the URL
  // pattern but no wording for it, so swap in a readable message on the way out.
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
              ? 'Must start with http:// or https://'
              : issue.message,
        })
      }
    })
    .transform((value) => value || undefined),
  description: recipe.description.trim().min(1, 'Description is required'),
  sections: z.array(sectionSchema).min(1, 'Add at least one section'),
})

// The blank-to-undefined transform makes input and output differ: fields carry
// the input shape, `onValid` and `toCreateRequest` get the output.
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
