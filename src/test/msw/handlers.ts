/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import {
  createIngredientHandler,
  createIngredientHandlerResponse201,
  createIngredientHandlerResponse409,
  createRecipeHandler,
  createRecipeHandlerResponse201,
  createRecipeHandlerResponse400,
  createRecipeHandlerResponse404,
  deleteIngredientHandler,
  deleteIngredientHandlerResponse204,
  getIngredientsHandler,
  getIngredientsHandlerResponse200,
  getRecipesHandler,
  searchIngredientsHandler,
  searchIngredientsHandlerResponse200,
  updateIngredientHandler,
  updateIngredientHandlerResponse200,
  updateIngredientHandlerResponse404,
  updateIngredientHandlerResponse409,
} from '@/shared/lib/api/__generated__/handlers'
import {
  createIngredientDTO,
  createRecipeDTO,
  createRecipeSummaryDTO,
} from '@/shared/lib/api/__generated__/mocks'
import type {
  IngredientDTO,
  PageResponseIngredientDTO,
  ProblemDetail,
} from '@/shared/lib/api/__generated__/types'

// Markers a test can post to exercise the two server-side failure paths without
// a real backend.
export const REJECTED_RECIPE_NAME = 'trigger-400'
export const DELETED_INGREDIENT_ID = 'deleted-ingredient'

const recipes = [
  createRecipeSummaryDTO({
    id: '11111111-1111-1111-1111-111111111111',
    name: 'Pancakes',
  }),
  createRecipeSummaryDTO({ name: 'Tomato Soup' }),
]

// Lowercase throughout, the way IngredientMapper.normalize stores them.
const seededIngredients = [
  createIngredientDTO({
    id: '33333333-3333-3333-3333-333333333333',
    name: 'black pepper',
  }),
  createIngredientDTO({ name: 'bell pepper' }),
  createIngredientDTO({ name: 'olive oil' }),
]

// POST mutates this list so a create shows up in the next list read. Reset
// between tests from src/test/setup.ts.
let ingredients: IngredientDTO[] = [...seededIngredients]

export function resetIngredients() {
  ingredients = [...seededIngredients]
}

function pageOf(
  all: IngredientDTO[],
  request: Request,
): PageResponseIngredientDTO {
  const { searchParams } = new URL(request.url)
  const page = Number(searchParams.get('page') ?? 0)
  const size = Number(searchParams.get('size') ?? 30)
  const start = page * size
  return {
    content: all.slice(start, start + size),
    page: {
      number: page,
      size,
      totalElements: all.length,
      totalPages: Math.max(1, Math.ceil(all.length / size)),
    },
  }
}

function nameTaken(name: string): ProblemDetail {
  return {
    type: 'urn:solocooking:error:ingredient-already-exists',
    detail: `Ingredient [${name}] already exists.`,
  }
}

export const handlers = [
  getRecipesHandler({
    content: recipes,
    page: {
      number: 0,
      size: 20,
      totalElements: recipes.length,
      totalPages: 1,
    },
  }),

  createRecipeHandler(async ({ request }) => {
    const { name, imageUrl, description, sections } = await request.json()
    // A picked ingredient was deleted between pick and submit: bare 404, no URN.
    const usesDeleted = sections.some((section) =>
      section.ingredients.some(
        (ingredient) => ingredient.ingredientId === DELETED_INGREDIENT_ID,
      ),
    )
    if (usesDeleted) {
      return createRecipeHandlerResponse404({ detail: 'Ingredient not found.' })
    }
    // Reserved name drives the 400 field-error path.
    if (name === REJECTED_RECIPE_NAME) {
      return createRecipeHandlerResponse400({
        title: 'Bad Request',
        status: 400,
        errors: { name: 'That name is not allowed.' },
      })
    }
    return createRecipeHandlerResponse201(
      createRecipeDTO({ name, imageUrl: imageUrl ?? null, description }),
    )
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
    const created = createIngredientDTO({ id: `generated-${name}`, name })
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
    if (
      ingredients.some(
        (ingredient) =>
          ingredient.name === name && ingredient.id !== ingredientId,
      )
    ) {
      return updateIngredientHandlerResponse409(nameTaken(name))
    }
    const updated = createIngredientDTO({ id: ingredientId, name })
    ingredients = ingredients.map((ingredient) =>
      ingredient.id === ingredientId ? updated : ingredient,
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
