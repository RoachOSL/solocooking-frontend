/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import type {
  IngredientDTO,
  RecipeSummaryDTO,
} from '@/shared/lib/api/__generated__/types'

const INGREDIENT_NAMES = [
  'almond flour',
  'apple',
  'arborio rice',
  'avocado',
  'baking powder',
  'basil',
  'bay leaf',
  'beef mince',
  'beetroot',
  'black pepper',
  'brown sugar',
  'butter',
  'carrot',
  'cheddar',
  'chicken breast',
  'chickpeas',
  'chilli flakes',
  'cinnamon',
  'coconut milk',
  'coriander',
  'cream cheese',
  'cucumber',
  'cumin',
  'dark chocolate',
  'dill',
  'egg',
  'feta',
  'garlic',
  'ginger',
  'greek yogurt',
  'honey',
  'kidney beans',
  'leek',
  'lemon',
  'lime',
  'maple syrup',
  'milk',
  'mozzarella',
  'mushroom',
  'oats',
  'olive oil',
  'onion',
  'oregano',
  'paprika',
  'parmesan',
  'parsley',
  'plain flour',
  'potato',
  'pumpkin',
  'red lentils',
  'red pepper',
  'salmon fillet',
  'salt',
  'slow-roasted cherry tomatoes in rosemary and garlic oil',
  'sour cream',
  'soy sauce',
  'spaghetti',
  'spinach',
  'tomato',
  'vanilla extract',
  'walnuts',
  'yeast',
]

interface DemoRecipe {
  name: string
  description: string
  icon?: string
  colors?: [string, string]
}

const RECIPES: DemoRecipe[] = [
  {
    name: 'Apple Crumble',
    description: 'Warm apples under a buttery oat crust.',
    icon: '🍎',
    colors: ['#f6c177', '#b4532a'],
  },
  {
    name: 'Avocado Toast',
    description: 'Five minutes, one lime and a pinch of chilli.',
    icon: '🥑',
    colors: ['#cfe8a9', '#4f7a3a'],
  },
  {
    name: 'Banana Pancakes',
    description: 'Three ingredients and no flour.',
    icon: '🥞',
    colors: ['#ffe29a', '#c98a2b'],
  },
  {
    name: 'Beef Chilli',
    description: 'Slow heat, dark chocolate and two kinds of beans.',
    icon: '🌶️',
    colors: ['#f08a5d', '#7a1f1f'],
  },
  {
    name: 'Beetroot Soup',
    description: 'Deep red, a little sour, best on the second day.',
    icon: '🍲',
    colors: ['#e27396', '#6a1436'],
  },
  {
    name: 'Black Bean Tacos',
    description: 'Crisp shells, lime and coriander.',
    icon: '🌮',
    colors: ['#ffd56b', '#b5651d'],
  },
  {
    name: 'Bread With No Kneading',
    description:
      'Time does the work: mix it in the evening, bake it in the morning.',
    icon: '🍞',
    colors: ['#f1d3a2', '#8a5a2b'],
  },
  {
    name: 'Carrot Cake',
    description: 'Walnuts, cinnamon and a thick layer of cream cheese.',
    icon: '🥕',
    colors: ['#ffc48c', '#c2571a'],
  },
  {
    name: 'Chicken Curry',
    description: 'Coconut milk, ginger and a lot of garlic.',
    icon: '🍛',
    colors: ['#ffd166', '#a4590b'],
  },
  {
    name: 'Chickpea Salad',
    description: 'Cucumber, feta and lemon. Keeps well in a lunch box.',
    icon: '🥗',
    colors: ['#d9ed92', '#52796f'],
  },
  {
    name: 'Chocolate Brownies',
    description: 'A crackly top and a soft middle.',
    icon: '🍫',
    colors: ['#c08457', '#3b1f14'],
  },
  {
    name: 'Dill Potatoes',
    description: 'New potatoes, butter and too much dill.',
    icon: '🥔',
    colors: ['#e9d8a6', '#7f6a2f'],
  },
  {
    name: 'Family Notes',
    description: 'A recipe without a picture, copied from a paper notebook.',
  },
  {
    name: 'Fried Rice',
    description: 'The best use of yesterday’s rice.',
    icon: '🍚',
    colors: ['#f4e4ba', '#a98743'],
  },
  {
    name: 'Garlic Prawns',
    description: 'Butter, parsley and bread for the sauce.',
    icon: '🍤',
    colors: ['#ffc2a1', '#c8553d'],
  },
  {
    name: 'Greek Salad',
    description: 'Big pieces, good olive oil, nothing else.',
    icon: '🫒',
    colors: ['#cce3de', '#3a6b5c'],
  },
  {
    name: 'Lemon Tart',
    description: 'Sharp filling, short crust.',
    icon: '🍋',
    colors: ['#fff3a3', '#d4a017'],
  },
  {
    name: 'Lentil Dal',
    description: 'A weeknight pot that costs next to nothing.',
    icon: '🥣',
    colors: ['#ffcf70', '#a65a00'],
  },
  {
    name: 'Mushroom Risotto',
    description: 'Twenty minutes of stirring, worth every one of them.',
    icon: '🍄',
    colors: ['#e6ccb2', '#7f5539'],
  },
  {
    name: 'Omelette',
    description: 'Soft in the middle, folded once.',
    icon: '🍳',
    colors: ['#fff0a5', '#d08c2c'],
  },
  {
    name: 'Pizza Margherita',
    description: 'Two days in the fridge make the dough.',
    icon: '🍕',
    colors: ['#ffb27d', '#b3261e'],
  },
  {
    name: 'Pumpkin Soup',
    description: 'Roast the pumpkin first, the rest is easy.',
    icon: '🎃',
    colors: ['#ffbf69', '#b85c00'],
  },
  {
    name: 'Ramen',
    description: 'A long broth for a cold Sunday.',
    icon: '🍜',
    colors: ['#f7d6a5', '#9c3d17'],
  },
  {
    name: 'Salmon With Honey And Soy',
    description: 'Sticky, salty, ready in a quarter of an hour.',
    icon: '🐟',
    colors: ['#ffb5a7', '#a44a3f'],
  },
  {
    name: 'Shakshuka',
    description: 'Eggs in tomatoes, straight from the pan.',
    icon: '🍅',
    colors: ['#ff9b85', '#a3201d'],
  },
  {
    name: 'Slow-Roasted Cherry Tomato And Rosemary Focaccia With Garlic Oil And Sea Salt',
    description:
      'A long name and a long description on purpose. The dough rests overnight, gets its dimples in the morning, and goes into a very hot oven with tomatoes that have already spent two hours at a low temperature.',
    icon: '🫓',
    colors: ['#f3c98b', '#8f4f1d'],
  },
  {
    name: 'Spaghetti Carbonara',
    description: 'Egg, cheese, pepper and no cream.',
    icon: '🍝',
    colors: ['#ffe8a3', '#b98a2f'],
  },
  {
    name: 'Spinach Pie',
    description: 'Thin pastry, feta and a mountain of spinach.',
    icon: '🥬',
    colors: ['#c7e59b', '#3d6b35'],
  },
  {
    name: 'Vegetable Stock',
    description: 'Everything left in the drawer, one hour, one pot.',
  },
  {
    name: 'Walnut Cookies',
    description: 'Brown butter and coarse salt.',
    icon: '🍪',
    colors: ['#edc9a0', '#8d5524'],
  },
]

const FIRST_RECIPE_DATE = Date.UTC(2026, 0, 5, 18)
const DAY_MS = 24 * 60 * 60 * 1000

function demoId(kind: number, index: number): string {
  return `${kind}0000000-0000-4000-8000-${String(index).padStart(12, '0')}`
}

function pictureOf({ icon, colors }: DemoRecipe): string | null {
  if (!icon || !colors) {
    return null
  }
  const [light, dark] = colors
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><radialGradient id="g" cy="35%"><stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/></radialGradient></defs><rect width="640" height="360" fill="url(#g)"/><text x="320" y="185" font-size="150" text-anchor="middle" dominant-baseline="central">${icon}</text></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export const DEMO_INGREDIENTS: IngredientDTO[] = INGREDIENT_NAMES.map(
  (name, index) => ({ id: demoId(1, index), name }),
)

export const DEMO_RECIPES: RecipeSummaryDTO[] = RECIPES.map((recipe, index) => {
  const changedAt = new Date(FIRST_RECIPE_DATE + index * 9 * DAY_MS)
  return {
    id: demoId(2, index),
    name: recipe.name,
    description: recipe.description,
    imageUrl: pictureOf(recipe),
    createdAt: changedAt.toISOString(),
    updatedAt: changedAt.toISOString(),
  }
})
