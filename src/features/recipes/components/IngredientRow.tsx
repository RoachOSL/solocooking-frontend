/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useState } from 'react'
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form'
import { Trash2 } from 'lucide-react'
import { Field } from '@/shared/components/Field'
import { Button } from '@/shared/components/ui/button'
import { FIELD_SHELL, Input } from '@/shared/components/ui/input'
import type { IngredientDTO } from '@/shared/lib/api/__generated__/types'
import { UNITS } from '@/shared/lib/units'
import {
  RECIPE_MAX_LENGTHS,
  type RecipeFormInput,
  type RecipeFormValues,
} from '../recipeSchema'
import { IngredientPicker } from './IngredientPicker'

interface IngredientRowProps {
  control: Control<RecipeFormInput, unknown, RecipeFormValues>
  register: UseFormRegister<RecipeFormInput>
  errors: FieldErrors<RecipeFormInput>
  sectionIndex: number
  index: number
  canRemove: boolean
  onRemove: () => void
}

export function IngredientRow({
  control,
  register,
  errors,
  sectionIndex,
  index,
  canRemove,
  onRemove,
}: IngredientRowProps) {
  const [selected, setSelected] = useState<IngredientDTO | null>(null)
  const path = `sections.${sectionIndex}.ingredients.${index}` as const
  const rowErrors = errors.sections?.[sectionIndex]?.ingredients?.[index]

  return (
    <div className="rounded-md border bg-background/60 p-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_7rem_8rem_auto]">
        <Field
          id={`${path}.ingredientId`}
          label="Ingredient"
          error={rowErrors?.ingredientId?.message}
        >
          {(controlProps) => (
            <Controller
              control={control}
              name={`${path}.ingredientId`}
              render={({ field }) => (
                <IngredientPicker
                  {...controlProps}
                  inputRef={field.ref}
                  value={selected}
                  onChange={(ingredient) => {
                    setSelected(ingredient)
                    field.onChange(ingredient?.id ?? '')
                  }}
                />
              )}
            />
          )}
        </Field>

        <Field
          id={`${path}.amount`}
          label="Amount"
          error={rowErrors?.amount?.message}
        >
          {(controlProps) => (
            <Input
              {...controlProps}
              type="number"
              step="any"
              min="0"
              inputMode="decimal"
              placeholder="200"
              {...register(`${path}.amount`)}
            />
          )}
        </Field>

        <Field
          id={`${path}.unit`}
          label="Unit"
          error={rowErrors?.unit?.message}
        >
          {(controlProps) => (
            <select
              {...controlProps}
              className={FIELD_SHELL}
              {...register(`${path}.unit`)}
            >
              <option value="" disabled>
                Unit
              </option>
              {UNITS.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          )}
        </Field>

        <div className="flex items-end">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remove ingredient"
            disabled={!canRemove}
            onClick={onRemove}
          >
            <Trash2 aria-hidden />
          </Button>
        </div>
      </div>

      <div className="mt-3">
        <Field
          id={`${path}.note`}
          label="Note (optional)"
          error={rowErrors?.note?.message}
        >
          {(controlProps) => (
            <Input
              {...controlProps}
              placeholder="finely chopped"
              maxLength={RECIPE_MAX_LENGTHS.note}
              {...register(`${path}.note`)}
            />
          )}
        </Field>
      </div>
    </div>
  )
}
