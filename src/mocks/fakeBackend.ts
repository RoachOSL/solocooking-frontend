/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import {
  createIngredientHandler,
  createIngredientHandlerResponse201,
  createIngredientHandlerResponse409,
  createRecipeHandler,
  createRecipeHandlerResponse201,
  deleteIngredientHandler,
  deleteIngredientHandlerResponse204,
  getIngredientsHandler,
  getIngredientsHandlerResponse200,
  getRecipesHandler,
  getRecipesHandlerResponse200,
  searchIngredientsHandler,
  searchIngredientsHandlerResponse200,
  updateIngredientHandler,
  updateIngredientHandlerResponse200,
  updateIngredientHandlerResponse404,
  updateIngredientHandlerResponse409,
} from '@/shared/lib/api/__generated__/handlers'
import { createRecipeDTO } from '@/shared/lib/api/__generated__/mocks'
import type {
  IngredientDTO,
  PageMetadata,
  ProblemDetail,
  RecipeSummaryDTO,
} from '@/shared/lib/api/__generated__/types'

interface FakeBackendData {
  ingredients: IngredientDTO[]
  recipes: RecipeSummaryDTO[]
}

function pageOf<Item extends { name: string }>(
  items: Item[],
  request: Request,
): { content: Item[]; page: PageMetadata } {
  const { searchParams } = new URL(request.url)
  const number = Number(searchParams.get('page') ?? 0)
  const size = Number(searchParams.get('size') ?? 30)
  const start = number * size
  return {
    content: items
      .toSorted((item, otherItem) => item.name.localeCompare(otherItem.name))
      .slice(start, start + size),
    page: {
      number,
      size,
      totalElements: items.length,
      totalPages: Math.ceil(items.length / size),
    },
  }
}

function nameTaken(name: string): ProblemDetail {
  return {
    type: 'urn:solocooking:error:ingredient-already-exists',
    detail: `Ingredient [${name}] already exists.`,
  }
}

export function createFakeBackend(initialData: FakeBackendData) {
  let { ingredients, recipes } = initialData

  function reset() {
    ;({ ingredients, recipes } = initialData)
  }

  const handlers = [
    getRecipesHandler(({ request }) =>
      getRecipesHandlerResponse200(pageOf(recipes, request)),
    ),

    createRecipeHandler(async ({ request }) => {
      const { name, imageUrl, description } = await request.json()
      const now = new Date().toISOString()
      const created = createRecipeDTO({
        id: crypto.randomUUID(),
        name,
        imageUrl: imageUrl ?? null,
        description,
        createdAt: now,
        updatedAt: now,
      })
      recipes = [...recipes, created]
      return createRecipeHandlerResponse201(created)
    }),

    getIngredientsHandler(({ request }) =>
      getIngredientsHandlerResponse200(pageOf(ingredients, request)),
    ),

    searchIngredientsHandler(({ request }) => {
      const term = new URL(request.url).searchParams.get('name') ?? ''
      const matches = ingredients.filter((ingredient) =>
        ingredient.name.includes(term.trim().toLowerCase()),
      )
      return searchIngredientsHandlerResponse200(pageOf(matches, request))
    }),

    createIngredientHandler(async ({ request }) => {
      const { name } = await request.json()
      if (ingredients.some((ingredient) => ingredient.name === name)) {
        return createIngredientHandlerResponse409(nameTaken(name))
      }
      const created = { id: crypto.randomUUID(), name }
      ingredients = [...ingredients, created]
      return createIngredientHandlerResponse201(created)
    }),

    updateIngredientHandler(async ({ params, request }) => {
      const { ingredientId } = params
      const current = ingredients.find(({ id }) => id === ingredientId)
      if (!current) {
        return updateIngredientHandlerResponse404({
          detail: 'Ingredient not found.',
        })
      }
      const name = (await request.json()).name ?? current.name
      const isNameTaken = ingredients.some(
        (ingredient) =>
          ingredient.name === name && ingredient.id !== current.id,
      )
      if (isNameTaken) {
        return updateIngredientHandlerResponse409(nameTaken(name))
      }
      const updated = { ...current, name }
      ingredients = ingredients.map((ingredient) =>
        ingredient.id === current.id ? updated : ingredient,
      )
      return updateIngredientHandlerResponse200(updated)
    }),

    deleteIngredientHandler(({ params }) => {
      ingredients = ingredients.filter(
        (ingredient) => ingredient.id !== params.ingredientId,
      )
      return deleteIngredientHandlerResponse204()
    }),
  ]

  return { handlers, reset }
}
