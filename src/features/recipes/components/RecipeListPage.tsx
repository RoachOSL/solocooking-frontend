/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/shared/components/ui/card'
import { ListPagination } from '@/shared/components/ListPagination'
import { LoadError } from '@/shared/components/LoadError'
import { Button } from '@/shared/components/ui/button'
import { PageSection } from '@/shared/components/PageSection'
import { cn } from '@/shared/lib/utils'
import { useRecipes } from '../api/useRecipes'

const PAGE_SIZE = 24

export function RecipeListPage() {
  const [page, setPage] = useState(0)
  const { data, isPending, isError, error, refetch, isPlaceholderData } =
    useRecipes({ page, size: PAGE_SIZE })

  return (
    <PageSection>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight">Recipes</h1>
        <Button asChild>
          <Link to="/recipes/new">
            <Plus aria-hidden className="size-4" />
            New recipe
          </Link>
        </Button>
      </div>

      {isPending && <p className="text-muted-foreground">Loading recipes…</p>}

      {isError && (
        <LoadError message={error.message} onRetry={() => refetch()} />
      )}

      {data && data.content.length === 0 && (
        <p className="text-muted-foreground">No recipes yet.</p>
      )}

      {data && data.content.length > 0 && (
        <>
          <ul
            className={cn(
              'grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
              isPlaceholderData && 'opacity-60',
            )}
          >
            {data.content.map((recipe) => (
              <li key={recipe.id}>
                <Link
                  to="/recipes/$recipeId"
                  params={{ recipeId: recipe.id }}
                  className="block h-full"
                >
                  <Card className="h-full transition-colors hover:border-ring">
                    {recipe.imageUrl && (
                      <img
                        src={recipe.imageUrl}
                        alt=""
                        className="h-40 w-full rounded-t-xl object-cover"
                      />
                    )}
                    <CardHeader>
                      <CardTitle>{recipe.name}</CardTitle>
                      {recipe.description && (
                        <CardDescription className="line-clamp-2">
                          {recipe.description}
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="text-xs text-muted-foreground">
                      Updated {new Date(recipe.updatedAt).toLocaleDateString()}
                    </CardContent>
                  </Card>
                </Link>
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
    </PageSection>
  )
}
