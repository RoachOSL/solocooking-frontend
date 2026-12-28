/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ImagePlus, Pencil, Plus } from 'lucide-react'
import { ListPagination } from '@/shared/components/ListPagination'
import { LoadError } from '@/shared/components/LoadError'
import { Button } from '@/shared/components/ui/button'
import { PageSection } from '@/shared/components/PageSection'
import { SearchField } from '@/shared/components/SearchField'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { cn } from '@/shared/lib/utils'
import type { IngredientDTO } from '@/shared/lib/api/__generated__/types'
import { INGREDIENT_NAME_MAX_LENGTH } from '@/shared/lib/ingredients/normalizeName'
import { useIngredientCatalog } from '@/shared/lib/ingredients/useIngredientCatalog'
import {
  CARD_GRID,
  PAGE_SIZE,
  SKELETON_COUNT,
  SKELETON_WIDTHS,
  skeletonVisibility,
} from '../catalogGrid'
import { IngredientFormDialog } from './IngredientFormDialog'

interface DialogContent {
  ingredient?: IngredientDTO
  initialName?: string
}

interface DialogState extends DialogContent {
  openedCount: number
  isOpen: boolean
}

function CatalogSkeleton() {
  const { t } = useTranslation()

  return (
    <div role="status">
      <span className="sr-only">{t('ingredients.loading')}</span>
      <ul aria-hidden className={CARD_GRID}>
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <li
            key={index}
            className={cn(
              'flex items-center gap-3 rounded-lg border bg-card p-2 shadow-card',
              skeletonVisibility(index),
            )}
          >
            <Skeleton className="size-12 shrink-0" />
            <Skeleton
              className={`h-4 ${SKELETON_WIDTHS[index % SKELETON_WIDTHS.length]}`}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function IngredientListPage() {
  const { t } = useTranslation()
  const [term, setTerm] = useState('')
  const [page, setPage] = useState(0)
  const [dialog, setDialog] = useState<DialogState>({
    openedCount: 0,
    isOpen: false,
  })
  const { catalog, searchedTerm, normalizedName, canAdd } =
    useIngredientCatalog(term, { page, size: PAGE_SIZE })
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    catalog

  if (!isPlaceholderData && data) {
    const lastPage = Math.max(0, data.page.totalPages - 1)
    if (page > lastPage) {
      setPage(lastPage)
    }
  }

  function changeTerm(nextTerm: string) {
    setTerm(nextTerm)
    setPage(0)
  }

  function openDialog(content: DialogContent) {
    setDialog({
      ...content,
      openedCount: dialog.openedCount + 1,
      isOpen: true,
    })
  }

  return (
    <PageSection>
      <h1 className="text-3xl font-semibold tracking-tight">
        {t('ingredients.title')}
      </h1>
      <p className="mt-2 text-muted-foreground">{t('ingredients.intro')}</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <SearchField
          value={term}
          onChange={(event) => changeTerm(event.target.value)}
          maxLength={INGREDIENT_NAME_MAX_LENGTH}
          aria-label={t('ingredients.searchLabel')}
          placeholder={t('ingredients.searchPlaceholder')}
          className="min-w-64 flex-1"
        />
        <Button
          className="h-12 max-w-full px-6"
          onClick={() =>
            openDialog({ initialName: canAdd ? normalizedName : '' })
          }
        >
          <Plus aria-hidden className="size-4" />
          <span className="truncate">
            {canAdd
              ? t('ingredients.add', { name: normalizedName })
              : t('ingredients.newIngredient')}
          </span>
        </Button>
      </div>

      <div className="mt-8">
        {isPending && <CatalogSkeleton />}

        {isError && (
          <LoadError message={error.message} onRetry={() => refetch()} />
        )}

        {data && !isPlaceholderData && data.content.length === 0 && (
          <p className="text-muted-foreground">
            {searchedTerm
              ? t('ingredients.noMatches', { term: searchedTerm })
              : t('ingredients.empty')}
          </p>
        )}

        {data && data.content.length > 0 && (
          <>
            <ul
              className={cn(
                CARD_GRID,
                'transition-opacity',
                isPlaceholderData && 'opacity-60',
              )}
            >
              {data.content.map((ingredient) => (
                <li key={ingredient.id}>
                  <button
                    type="button"
                    onClick={() => openDialog({ ingredient })}
                    className="group flex w-full items-center gap-3 rounded-lg border bg-card p-2 text-left shadow-card transition-colors hover:border-ring hover:bg-accent"
                  >
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-md border bg-muted">
                      <ImagePlus
                        aria-hidden
                        className="size-4 text-muted-foreground/70"
                      />
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium capitalize">
                      {ingredient.name}
                    </span>
                    <Pencil
                      aria-hidden
                      className="mr-1 size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100"
                    />
                  </button>
                </li>
              ))}
            </ul>

            <ListPagination
              page={page}
              shownPage={data.page.number}
              totalPages={data.page.totalPages}
              onPageChange={setPage}
            />
          </>
        )}
      </div>

      <IngredientFormDialog
        key={dialog.openedCount}
        isOpen={dialog.isOpen}
        onClose={() => setDialog({ ...dialog, isOpen: false })}
        ingredient={dialog.ingredient}
        initialName={dialog.initialName}
      />
    </PageSection>
  )
}
