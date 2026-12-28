/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import type { Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { Check, Plus } from 'lucide-react'
import { FormError } from '@/shared/components/Field'
import { LoadError } from '@/shared/components/LoadError'
import { Input } from '@/shared/components/ui/input'
import type { IngredientDTO } from '@/shared/lib/api/__generated__/types'
import { INGREDIENT_NAME_MAX_LENGTH } from '@/shared/lib/ingredients/normalizeName'
import { cn } from '@/shared/lib/utils'
import { useIngredientPicker } from './useIngredientPicker'

interface IngredientPickerProps {
  id: string
  inputRef?: Ref<HTMLInputElement>
  value: IngredientDTO | null
  onChange: (ingredient: IngredientDTO | null) => void
  'aria-invalid'?: true
  'aria-describedby'?: string
}

export function IngredientPicker({
  id,
  inputRef,
  value,
  onChange,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedby,
}: IngredientPickerProps) {
  const { t } = useTranslation()
  const picker = useIngredientPicker({ value, onChange })
  const listId = `${id}-listbox`
  const addErrorId = `${id}-add-error`
  const addIndex = picker.results.length
  const describedBy = [ariaDescribedby, picker.addError && addErrorId]
    .filter(Boolean)
    .join(' ')

  function optionId(index: number) {
    return `${id}-option-${index}`
  }

  return (
    <div
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          picker.close()
        }
      }}
    >
      <div className="relative">
        <Input
          id={id}
          ref={inputRef}
          role="combobox"
          aria-expanded={picker.isListShown}
          aria-controls={picker.isListShown ? listId : undefined}
          aria-autocomplete="list"
          aria-activedescendant={
            picker.isListShown && picker.activeIndex >= 0
              ? optionId(picker.activeIndex)
              : undefined
          }
          aria-invalid={ariaInvalid}
          aria-describedby={describedBy || undefined}
          autoComplete="off"
          value={picker.query}
          maxLength={INGREDIENT_NAME_MAX_LENGTH}
          placeholder={t('ingredientPicker.placeholder')}
          className={cn(value && 'pr-9')}
          onChange={(event) => picker.changeQuery(event.target.value)}
          onFocus={picker.open}
          onKeyDown={picker.handleKeyDown}
        />

        {value && (
          <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-primary">
            <Check aria-hidden className="size-4" />
          </span>
        )}

        {picker.isPanelShown && (
          <div
            onMouseDown={(event) => event.preventDefault()}
            className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-md border bg-card p-1 shadow-lg"
          >
            {picker.isListShown && (
              <ul
                id={listId}
                role="listbox"
                aria-label={t('ingredientPicker.list')}
              >
                {picker.results.map((ingredient, index) => (
                  <li
                    key={ingredient.id}
                    id={optionId(index)}
                    role="option"
                    aria-selected={index === picker.activeIndex}
                    onMouseEnter={() => picker.setActiveIndex(index)}
                    onClick={() => picker.select(ingredient)}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm capitalize',
                      index === picker.activeIndex &&
                        'bg-accent text-accent-foreground',
                    )}
                  >
                    {ingredient.name}
                    {value?.id === ingredient.id && (
                      <Check aria-hidden className="size-4 text-primary" />
                    )}
                  </li>
                ))}

                {picker.canAdd && (
                  <li
                    id={optionId(addIndex)}
                    role="option"
                    aria-selected={addIndex === picker.activeIndex}
                    onMouseEnter={() => picker.setActiveIndex(addIndex)}
                    onClick={picker.addIngredient}
                    className={cn(
                      'flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm',
                      addIndex === picker.activeIndex &&
                        'bg-accent text-accent-foreground',
                    )}
                  >
                    <Plus aria-hidden className="size-4 shrink-0" />
                    {picker.isAdding
                      ? t('ingredientPicker.adding')
                      : t('ingredientPicker.add', {
                          name: picker.normalizedName,
                        })}
                  </li>
                )}
              </ul>
            )}

            {(picker.hasNoMatches || picker.isRetryingSearch) && (
              <p
                role="status"
                className="px-2 py-1.5 text-sm text-muted-foreground"
              >
                {t(
                  picker.isRetryingSearch
                    ? 'ingredientPicker.stillSearching'
                    : 'ingredientPicker.noMatches',
                )}
              </p>
            )}

            {picker.searchError && (
              <div className="p-2 text-sm">
                <LoadError
                  message={picker.searchError.message}
                  onRetry={picker.retrySearch}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <FormError id={addErrorId} message={picker.addError?.message} />
    </div>
  )
}
