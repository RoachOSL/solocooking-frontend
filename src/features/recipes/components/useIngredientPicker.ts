/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useState, type KeyboardEvent } from 'react'
import type { IngredientDTO } from '@/shared/lib/api/__generated__/types'
import { useCreateIngredient } from '@/shared/lib/ingredients/useCreateIngredient'
import { useIngredientCatalog } from '@/shared/lib/ingredients/useIngredientCatalog'

const RESULT_LIMIT = 8
const NO_ACTIVE_OPTION = -1

interface IngredientPickerOptions {
  value: IngredientDTO | null
  onChange: (ingredient: IngredientDTO | null) => void
}

export function useIngredientPicker({
  value,
  onChange,
}: IngredientPickerOptions) {
  const [query, setQuery] = useState(value?.name ?? '')
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(NO_ACTIVE_OPTION)
  const [syncedValue, setSyncedValue] = useState(value)

  if (value && value !== syncedValue) {
    setSyncedValue(value)
    setQuery(value.name)
  }

  const { catalog, searchedTerm, normalizedName, canAdd } =
    useIngredientCatalog(query, { size: RESULT_LIMIT })
  const create = useCreateIngredient()

  const isRetryingSearch =
    catalog.isFetching &&
    catalog.failureCount > 0 &&
    (catalog.isPending || catalog.isPlaceholderData)
  const results = isRetryingSearch ? [] : (catalog.data?.content ?? [])
  const optionCount = results.length + (canAdd ? 1 : 0)
  const hasNoMatches =
    searchedTerm !== '' &&
    catalog.isSuccess &&
    !catalog.isFetching &&
    optionCount === 0

  function close() {
    setIsOpen(false)
    setActiveIndex(NO_ACTIVE_OPTION)
  }

  function select(ingredient: IngredientDTO) {
    onChange(ingredient)
    setQuery(ingredient.name)
    close()
  }

  function changeQuery(nextQuery: string) {
    setQuery(nextQuery)
    setIsOpen(true)
    setActiveIndex(NO_ACTIVE_OPTION)
    create.reset()
    if (value && nextQuery !== value.name) {
      onChange(null)
    }
  }

  function addIngredient() {
    if (!canAdd || create.isPending) {
      return
    }
    create.mutate(
      { body: { name: normalizedName } },
      { onSuccess: select, onError: close },
    )
  }

  function chooseActiveOption() {
    if (activeIndex < results.length) {
      select(results[activeIndex])
    } else {
      addIngredient()
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setIsOpen(true)
        setActiveIndex(Math.min(activeIndex + 1, optionCount - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActiveIndex(Math.max(activeIndex - 1, 0))
        break
      case 'Enter':
        if (isOpen && activeIndex >= 0 && activeIndex < optionCount) {
          event.preventDefault()
          chooseActiveOption()
        }
        break
      case 'Escape':
        if (isOpen) {
          event.preventDefault()
          close()
        }
        break
    }
  }

  return {
    query,
    results,
    normalizedName,
    canAdd,
    hasNoMatches,
    isRetryingSearch,
    activeIndex,
    isListShown: isOpen && optionCount > 0,
    isPanelShown:
      isOpen &&
      (optionCount > 0 || hasNoMatches || isRetryingSearch || catalog.isError),
    searchError: catalog.error,
    retrySearch: () => catalog.refetch(),
    isAdding: create.isPending,
    addError: create.error,
    open: () => setIsOpen(true),
    close,
    select,
    changeQuery,
    addIngredient,
    setActiveIndex,
    handleKeyDown,
  }
}
