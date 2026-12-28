/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { Check, Plus } from 'lucide-react'
import { Input } from '@/shared/components/ui/input'
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue'
import { cn } from '@/shared/lib/utils'
import type { IngredientDTO } from '@/shared/lib/api/__generated__/types'
import {
  useIngredientCatalog,
  useCreateIngredient,
} from '../hooks/useIngredients'
import { normalizeName } from '../normalizeName'

const RESULT_LIMIT = 8

type IngredientPickerProps = {
  value: IngredientDTO | null
  onChange: (ingredient: IngredientDTO | null) => void
  id?: string
  'aria-label'?: string
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

// A search-as-you-type combobox over the catalog. It owns ingredient domain
// knowledge — the search endpoint, name normalization, and the create-missing
// affordance — so recipes can consume one control instead of rebuilding it.
export function IngredientPicker({
  value,
  onChange,
  id,
  'aria-label': ariaLabel,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedby,
}: IngredientPickerProps) {
  const generatedId = useId()
  const baseId = id ?? generatedId
  const listId = `${baseId}-listbox`

  const [query, setQuery] = useState(value?.name ?? '')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const [syncedValue, setSyncedValue] = useState(value)
  const blurTimeout = useRef<ReturnType<typeof setTimeout>>(undefined)

  // A selection arriving from outside (parent set a new ingredient) drives the
  // field text. Guarded to a truthy value so clearing the selection while the
  // user types does not wipe what they are typing. Render-time, not an effect.
  if (value && value !== syncedValue) {
    setSyncedValue(value)
    setQuery(value.name)
  }

  const debouncedQuery = useDebouncedValue(query)
  const catalog = useIngredientCatalog(debouncedQuery, { size: RESULT_LIMIT })
  const create = useCreateIngredient()

  const results = catalog.data?.content ?? []
  const normalized = normalizeName(query)
  const searching = debouncedQuery.trim().length > 0

  // A failed or in-flight search is not proof the name is free; only an exact,
  // settled miss offers the create shortcut — the same gate the catalog uses.
  const canAdd =
    searching &&
    normalized.length > 0 &&
    normalizeName(debouncedQuery) === normalized &&
    catalog.isSuccess &&
    !catalog.isFetching &&
    !results.some((ingredient) => ingredient.name === normalized)

  const optionCount = results.length + (canAdd ? 1 : 0)
  const addIndex = canAdd ? results.length : -1

  useEffect(() => () => clearTimeout(blurTimeout.current), [])

  function optionId(index: number) {
    return `${baseId}-option-${index}`
  }

  function commit(ingredient: IngredientDTO) {
    onChange(ingredient)
    setQuery(ingredient.name)
    setOpen(false)
    setActiveIndex(-1)
  }

  function handleQueryChange(next: string) {
    setQuery(next)
    setOpen(true)
    setActiveIndex(-1)
    // Editing away from the chosen name drops the selection, so a stale id can
    // never ride a submit.
    if (value && next !== value.name) {
      onChange(null)
    }
  }

  function handleCreate() {
    if (!canAdd || create.isPending) {
      return
    }
    create.mutate({ body: { name: normalized } }, { onSuccess: commit })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setOpen(true)
      setActiveIndex((index) => Math.min(index + 1, optionCount - 1))
      return
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((index) => Math.max(index - 1, 0))
      return
    }
    if (event.key === 'Enter') {
      if (!open || activeIndex < 0) {
        return
      }
      event.preventDefault()
      if (activeIndex === addIndex) {
        handleCreate()
      } else if (results[activeIndex]) {
        commit(results[activeIndex])
      }
      return
    }
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      setOpen(false)
      setActiveIndex(-1)
    }
  }

  const activeId = activeIndex >= 0 ? optionId(activeIndex) : undefined
  const showList =
    open && (optionCount > 0 || (searching && !catalog.isFetching))

  return (
    <div className="relative">
      <Input
        id={baseId}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeId}
        aria-label={ariaLabel}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedby}
        autoComplete="off"
        value={query}
        maxLength={255}
        placeholder="Search an ingredient…"
        className={cn(value && 'pr-9')}
        onChange={(event) => handleQueryChange(event.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          blurTimeout.current = setTimeout(() => setOpen(false), 100)
        }}
        onKeyDown={handleKeyDown}
      />

      {value && (
        <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-primary">
          <Check aria-hidden className="size-4" />
        </span>
      )}

      {showList && (
        <ul
          id={listId}
          role="listbox"
          // Hold focus on the input so a click selects instead of blurring away.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-md border bg-card p-1 shadow-lg"
        >
          {results.map((ingredient, index) => (
            <li
              key={ingredient.id}
              id={optionId(index)}
              role="option"
              aria-selected={index === activeIndex}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => commit(ingredient)}
              className={cn(
                'flex cursor-pointer items-center justify-between gap-2 rounded-sm px-2 py-1.5 text-sm capitalize',
                index === activeIndex && 'bg-accent text-accent-foreground',
              )}
            >
              {ingredient.name}
              {value?.id === ingredient.id && (
                <Check aria-hidden className="size-4 text-primary" />
              )}
            </li>
          ))}

          {canAdd && (
            <li
              id={optionId(addIndex)}
              role="option"
              aria-selected={addIndex === activeIndex}
              onMouseEnter={() => setActiveIndex(addIndex)}
              onClick={handleCreate}
              className={cn(
                'flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm',
                addIndex === activeIndex && 'bg-accent text-accent-foreground',
              )}
            >
              <Plus aria-hidden className="size-4" />
              {create.isPending ? 'Adding…' : `Add “${normalized}”`}
            </li>
          )}

          {searching && !catalog.isFetching && optionCount === 0 && (
            <li className="px-2 py-1.5 text-sm text-muted-foreground">
              No matches.
            </li>
          )}
        </ul>
      )}
    </div>
  )
}
