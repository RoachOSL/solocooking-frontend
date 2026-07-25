/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { createBrowserRouter } from 'react-router'
import App from './App'
import { HomePage } from './HomePage'
import { RouteErrorPage } from './RouteErrorPage'
import {
  RecipeListPage,
  RecipeDetailPage,
  RecipeFormPage,
} from '@/features/recipes'
import { IngredientListPage } from '@/features/ingredients'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    errorElement: <RouteErrorPage />,
    children: [
      { index: true, element: <HomePage />, handle: { title: 'Home' } },
      {
        path: 'recipes',
        element: <RecipeListPage />,
        handle: { title: 'Recipes' },
      },
      {
        // Before `recipes/:id`, so `new` is matched as itself, not an id.
        path: 'recipes/new',
        element: <RecipeFormPage />,
        handle: { title: 'New recipe' },
      },
      {
        path: 'recipes/:id',
        element: <RecipeDetailPage />,
        handle: { title: 'Recipe' },
      },
      {
        path: 'ingredients',
        element: <IngredientListPage />,
        handle: { title: 'Ingredients' },
      },
      {
        path: '*',
        element: <RouteErrorPage />,
        handle: { title: 'Not found' },
      },
    ],
  },
])
