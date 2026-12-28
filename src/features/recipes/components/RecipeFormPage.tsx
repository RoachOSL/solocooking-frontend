/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useTranslation } from 'react-i18next'
import { Plus } from 'lucide-react'
import { Field, FormError } from '@/shared/components/Field'
import { PageSection } from '@/shared/components/PageSection'
import { Button } from '@/shared/components/ui/button'
import { FIELD_SHELL, Input } from '@/shared/components/ui/input'
import { cn } from '@/shared/lib/utils'
import { EMPTY_SECTION, RECIPE_MAX_LENGTHS } from '../recipeSchema'
import { SectionCard } from './SectionCard'
import { useRecipeForm } from './useRecipeForm'

export function RecipeFormPage() {
  const { t } = useTranslation()
  const { register, control, errors, sections, isSaving, submit, cancel } =
    useRecipeForm()

  return (
    <PageSection>
      <h1 className="text-3xl font-semibold tracking-tight">
        {t('recipeForm.title')}
      </h1>
      <p className="mt-2 text-muted-foreground">{t('recipeForm.intro')}</p>

      <form onSubmit={submit} className="mt-8 space-y-6">
        <div className="space-y-5 rounded-lg border bg-card p-4 shadow-card">
          <Field
            id="name"
            label={t('common.name')}
            error={errors.name?.message}
          >
            {(controlProps) => (
              <Input
                {...controlProps}
                placeholder={t('recipeForm.namePlaceholder')}
                maxLength={RECIPE_MAX_LENGTHS.name}
                autoFocus
                {...register('name')}
              />
            )}
          </Field>

          <Field
            id="imageUrl"
            label={t('recipeForm.imageUrl')}
            error={errors.imageUrl?.message}
          >
            {(controlProps) => (
              <Input
                {...controlProps}
                type="url"
                placeholder="https://example.com/pasta.jpg"
                maxLength={RECIPE_MAX_LENGTHS.imageUrl}
                {...register('imageUrl')}
              />
            )}
          </Field>

          <Field
            id="description"
            label={t('recipeForm.description')}
            error={errors.description?.message}
          >
            {(controlProps) => (
              <textarea
                {...controlProps}
                rows={3}
                placeholder={t('recipeForm.descriptionPlaceholder')}
                maxLength={RECIPE_MAX_LENGTHS.description}
                className={cn(FIELD_SHELL, 'h-auto py-2')}
                {...register('description')}
              />
            )}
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
              canRemove={sections.fields.length > 1}
              onRemove={() => sections.remove(index)}
            />
          ))}
        </div>

        <FormError message={errors.sections?.message} />

        <Button
          type="button"
          variant="outline"
          onClick={() => sections.append(EMPTY_SECTION)}
        >
          <Plus aria-hidden />
          {t('recipeForm.addSection')}
        </Button>

        <FormError message={errors.root?.message} />

        <div className="flex items-center gap-3 border-t pt-6">
          <Button type="submit" disabled={isSaving}>
            {t(isSaving ? 'common.saving' : 'recipeForm.save')}
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={isSaving}
            onClick={cancel}
          >
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </PageSection>
  )
}
