/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import {
  useForm,
  useFieldArray,
  Controller,
  type Control,
  type UseFormRegister,
  type FieldErrors,
} from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { PageSection } from '@/shared/components/PageSection'
import { FIELD_SHELL, Input } from '@/shared/components/ui/input'
import { UNITS } from '@/shared/lib/units'
import { cn } from '@/shared/lib/utils'
import { IngredientPicker } from '@/features/ingredients'
import type { IngredientDTO } from '@/shared/lib/api/__generated__/types'
import type { AppError } from '@/shared/lib/api/errors'
import {
  recipeSchema,
  toCreateRequest,
  type RecipeFormInput,
  type RecipeFormValues,
} from '../recipeSchema'
import { useCreateRecipe } from '../hooks/useCreateRecipe'

const EMPTY_INGREDIENT = { ingredientId: '', amount: '', unit: '', note: '' }
const EMPTY_SECTION = { name: '', ingredients: [EMPTY_INGREDIENT] }

const DEFAULT_VALUES: RecipeFormInput = {
  name: '',
  imageUrl: '',
  description: '',
  sections: [EMPTY_SECTION],
}

// Field label + optional error, one row above the control it names.
function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string
  htmlFor: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function IngredientRow({
  control,
  register,
  errors,
  sectionIndex,
  index,
  onRemove,
  canRemove,
}: {
  control: Control<RecipeFormInput, unknown, RecipeFormValues>
  register: UseFormRegister<RecipeFormInput>
  errors: FieldErrors<RecipeFormInput>
  sectionIndex: number
  index: number
  onRemove: () => void
  canRemove: boolean
}) {
  // The picker speaks in whole ingredients; the form stores only the id. Hold
  // the picked ingredient here so the row can show its name, and mirror the id
  // into the field the schema validates.
  const [selected, setSelected] = useState<IngredientDTO | null>(null)
  const rowErrors = errors.sections?.[sectionIndex]?.ingredients?.[index]
  const base = `sections.${sectionIndex}.ingredients.${index}` as const

  return (
    <div className="rounded-md border bg-background/60 p-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_7rem_8rem_auto]">
        <Field
          label="Ingredient"
          htmlFor={`${base}.ingredientId`}
          error={rowErrors?.ingredientId?.message}
        >
          <Controller
            control={control}
            name={`${base}.ingredientId`}
            render={({ field, fieldState }) => (
              <IngredientPicker
                id={`${base}.ingredientId`}
                value={selected}
                onChange={(ingredient) => {
                  setSelected(ingredient)
                  field.onChange(ingredient?.id ?? '')
                }}
                aria-label="Ingredient"
                aria-invalid={fieldState.invalid || undefined}
              />
            )}
          />
        </Field>

        <Field
          label="Amount"
          htmlFor={`${base}.amount`}
          error={rowErrors?.amount?.message}
        >
          <Input
            id={`${base}.amount`}
            type="number"
            step="any"
            min="0"
            inputMode="decimal"
            placeholder="200"
            aria-invalid={rowErrors?.amount ? true : undefined}
            {...register(`${base}.amount`)}
          />
        </Field>

        <Field
          label="Unit"
          htmlFor={`${base}.unit`}
          error={rowErrors?.unit?.message}
        >
          <select
            id={`${base}.unit`}
            className={FIELD_SHELL}
            aria-invalid={rowErrors?.unit ? true : undefined}
            defaultValue=""
            {...register(`${base}.unit`)}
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
          label="Note (optional)"
          htmlFor={`${base}.note`}
          error={rowErrors?.note?.message}
        >
          <Input
            id={`${base}.note`}
            placeholder="finely chopped"
            maxLength={500}
            {...register(`${base}.note`)}
          />
        </Field>
      </div>
    </div>
  )
}

function SectionCard({
  control,
  register,
  errors,
  index,
  onRemove,
  canRemove,
}: {
  control: Control<RecipeFormInput, unknown, RecipeFormValues>
  register: UseFormRegister<RecipeFormInput>
  errors: FieldErrors<RecipeFormInput>
  index: number
  onRemove: () => void
  canRemove: boolean
}) {
  const rows = useFieldArray({
    control,
    name: `sections.${index}.ingredients`,
  })
  const sectionErrors = errors.sections?.[index]

  return (
    <fieldset className="rounded-lg border bg-card p-4 shadow-card">
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <Field
            label={`Section ${index + 1}`}
            htmlFor={`sections.${index}.name`}
            error={sectionErrors?.name?.message}
          >
            <Input
              id={`sections.${index}.name`}
              placeholder="Dough, Sauce, Topping…"
              maxLength={255}
              aria-invalid={sectionErrors?.name ? true : undefined}
              {...register(`sections.${index}.name`)}
            />
          </Field>
        </div>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label="Remove section"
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
            onRemove={() => rows.remove(rowIndex)}
            canRemove={rows.fields.length > 1}
          />
        ))}
      </div>

      {typeof sectionErrors?.ingredients?.message === 'string' && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {sectionErrors.ingredients.message}
        </p>
      )}

      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-3"
        onClick={() => rows.append({ ...EMPTY_INGREDIENT })}
      >
        <Plus aria-hidden />
        Add ingredient
      </Button>
    </fieldset>
  )
}

// Maps a server field key (`sections[0].ingredients[1].amount`) onto the RHF
// path shape (`sections.0.ingredients.1.amount`).
function toFieldPath(key: string) {
  return key.replace(/\[(\d+)\]/g, '.$1')
}

export function RecipeFormPage() {
  const navigate = useNavigate()
  const create = useCreateRecipe()
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RecipeFormInput, unknown, RecipeFormValues>({
    resolver: zodResolver(recipeSchema),
    defaultValues: DEFAULT_VALUES,
  })

  const sections = useFieldArray({ control, name: 'sections' })

  function applyServerErrors(error: AppError) {
    if (error.status === 404) {
      setFormError(
        'One of the picked ingredients no longer exists. Refresh the picker and try again.',
      )
      return
    }
    const fieldErrors = error.fieldErrors
    if (fieldErrors && Object.keys(fieldErrors).length > 0) {
      for (const [key, message] of Object.entries(fieldErrors)) {
        setError(toFieldPath(key) as `sections.${number}.name`, { message })
      }
      return
    }
    setFormError(error.message)
  }

  function onValid(values: RecipeFormValues) {
    setFormError(null)
    create.mutate(
      { body: toCreateRequest(values) },
      {
        onSuccess: () => navigate({ to: '/recipes' }),
        onError: (error) => applyServerErrors(error as AppError),
      },
    )
  }

  return (
    <PageSection>
      <h1 className="text-3xl font-semibold tracking-tight">New recipe</h1>
      <p className="mt-2 text-muted-foreground">
        Name it, show it off, and lay out what goes in — section by section.
      </p>

      <form onSubmit={handleSubmit(onValid)} className="mt-8 space-y-6">
        <div className="space-y-5 rounded-lg border bg-card p-4 shadow-card">
          <Field label="Name" htmlFor="name" error={errors.name?.message}>
            <Input
              id="name"
              placeholder="Weeknight tomato pasta"
              maxLength={255}
              autoFocus
              aria-invalid={errors.name ? true : undefined}
              {...register('name')}
            />
          </Field>

          <Field
            label="Image URL (optional)"
            htmlFor="imageUrl"
            error={errors.imageUrl?.message}
          >
            <Input
              id="imageUrl"
              type="url"
              placeholder="https://example.com/pasta.jpg"
              maxLength={2048}
              aria-invalid={errors.imageUrl ? true : undefined}
              {...register('imageUrl')}
            />
          </Field>

          <Field
            label="Description"
            htmlFor="description"
            error={errors.description?.message}
          >
            <textarea
              id="description"
              rows={3}
              placeholder="What makes this one worth cooking?"
              maxLength={5000}
              aria-invalid={errors.description ? true : undefined}
              className={cn(FIELD_SHELL, 'h-auto py-2')}
              {...register('description')}
            />
          </Field>
        </div>

        <div className="space-y-4">
          {sections.fields.map((section, index) => (
            <SectionCard
              key={section.id}
              control={control}
              register={register}
              errors={errors}
              index={index}
              onRemove={() => sections.remove(index)}
              canRemove={sections.fields.length > 1}
            />
          ))}
        </div>

        {typeof errors.sections?.message === 'string' && (
          <p role="alert" className="text-sm text-destructive">
            {errors.sections.message}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => sections.append({ ...EMPTY_SECTION })}
          >
            <Plus aria-hidden />
            Add section
          </Button>
        </div>

        {formError && (
          <p role="alert" className="text-sm text-destructive">
            {formError}
          </p>
        )}

        <div className="flex items-center gap-3 border-t pt-6">
          <Button type="submit" disabled={create.isPending}>
            {create.isPending ? 'Saving…' : 'Save recipe'}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={create.isPending}
            onClick={() => navigate({ to: '/recipes' })}
          >
            Cancel
          </Button>
        </div>
      </form>
    </PageSection>
  )
}
