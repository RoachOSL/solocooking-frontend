/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useTranslation } from 'react-i18next'
import { Button } from '@/shared/components/ui/button'

interface ListPaginationProps {
  page: number
  shownPage: number
  totalPages: number
  onPageChange: (page: number) => void
}

export function ListPagination({
  page,
  shownPage,
  totalPages,
  onPageChange,
}: ListPaginationProps) {
  const { t } = useTranslation()

  return (
    <div className="mt-6 flex items-center justify-between">
      <Button
        variant="outline"
        disabled={page === 0}
        onClick={() => onPageChange(page - 1)}
      >
        {t('common.previous')}
      </Button>
      <span className="text-sm text-muted-foreground">
        {t('common.pageOf', {
          page: shownPage + 1,
          totalPages: Math.max(1, totalPages),
        })}
      </span>
      <Button
        variant="outline"
        disabled={page >= totalPages - 1}
        onClick={() => onPageChange(page + 1)}
      >
        {t('common.next')}
      </Button>
    </div>
  )
}
