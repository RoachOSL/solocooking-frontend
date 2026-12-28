/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Plus, Trash2 } from 'lucide-react'
import { Field, FormError } from '@/shared/components/Field'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import {
  EMPTY_INGREDIENT,
  RECIPE_MAX_LENGTHS,
  type RecipeFormInput,
  type RecipeFormValues,
} from '../recipeSchema'
import { IngredientRow } from './IngredientRow'

interface SectionCardProps {
  control: Control<RecipeFormInput, unknown, RecipeFormValues>
  register: UseFormRegister<RecipeFormInput>
  errors: FieldErrors<RecipeFormInput>
  index: number
  canRemove: boolean
  onRemove: () => void
}

export function SectionCard({
  control,
  register,
  errors,
  index,
  canRemove,
  onRemove,
}: SectionCardProps) {
  const { t } = useTranslation()
  const rows = useFieldArray({
    control,
    name: `sections.${index}.ingredients`,
  })
  const sectionErrors = errors.sections?.[index]
  const label = t('recipeForm.section', { number: index + 1 })

  return (
    <fieldset className="rounded-lg border bg-card p-4 shadow-card">
      <legend className="sr-only">{label}</legend>
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <Field
            id={`sections.${index}.name`}
            label={label}
            error={sectionErrors?.name?.message}
          >
            {(controlProps) => (
              <Input
                {...controlProps}
                placeholder={t('recipeForm.sectionPlaceholder')}
                maxLength={RECIPE_MAX_LENGTHS.sectionName}
                {...register(`sections.${index}.name`)}
              />
            )}
          </Field>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="mt-6.5"
          aria-label={t('recipeForm.removeSection')}
          disabled={!canRemove}
          onClick={onRemove}
        >
          <Trash2 aria-hidden />
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        {rows.fields.map((row, rowIndex) => (
          <IngredientRow
            key={row.id}
            control={control}
            register={register}
            errors={errors}
            sectionIndex={index}
            index={rowIndex}
            canRemove={rows.fields.length > 1}
            onRemove={() => rows.remove(rowIndex)}
          />
        ))}
      </div>

      <FormError message={sectionErrors?.ingredients?.message} />

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-3"
        onClick={() => rows.append(EMPTY_INGREDIENT)}
      >
        <Plus aria-hidden />
        {t('recipeForm.addIngredient')}
      </Button>
    </fieldset>
  )
}
