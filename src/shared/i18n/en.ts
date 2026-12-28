/*
 * Copyright (c) 2026 dev.soloprogramming
 */

export const en = {
  common: {
    cancel: 'Cancel',
    close: 'Close',
    loading: 'Loading',
    name: 'Name',
    next: 'Next',
    notifications: 'Notifications',
    pageOf: 'Page {{page}} of {{totalPages}}',
    previous: 'Previous',
    saving: 'Saving…',
    soon: 'Soon',
    tryAgain: 'Try again',
  },
  pageTitle: {
    home: 'Home',
    ingredients: 'Ingredients',
    newRecipe: 'New recipe',
    notFound: 'Not found',
    recipe: 'Recipe',
    recipes: 'Recipes',
  },
  shell: {
    chefLevel: 'Chef Lv. 3',
    cook: 'COOK',
    cookFlash: 'COOK!',
    pageChanged: 'Page changed',
    switchLanguage: 'PL – przełącz na polski',
    switchToDark: 'Switch to dark mode',
    switchToLight: 'Switch to light mode',
    turnEmbersOff: 'Turn off background embers',
    turnEmbersOn: 'Turn on background embers',
  },
  routeError: {
    backToHome: 'Back to home',
    pageFailed: {
      title: 'Something went wrong',
      description:
        'An unexpected error occurred. Try going back to the home page.',
    },
    pageMissing: {
      title: 'Page not found',
      description: 'The page you are looking for does not exist.',
    },
  },
  home: {
    tagline: 'Your personal recipe collection and ingredient catalog.',
    browseRecipes: 'Browse recipes',
    browseIngredients: 'Browse ingredients',
    searchLabel: 'Search recipes',
    searchPlaceholder: 'Search recipes…',
    difficultyRank: 'Difficulty rank',
    recipeCount: '12 recipes',
    ingredientCount: '34 ingredients',
    recentRecipes: 'Recent recipes',
    updatedRecently: 'Updated recently',
    quest: {
      title: 'Daily quest',
      goal: 'Cook Tomato Soup',
      description: "Complete today's quest to keep your streak.",
      reward: 'Reward: +50 XP',
      progress: 'Progress 0/1',
    },
    recent: {
      pancakes: {
        name: 'Pancakes',
        description: 'Fluffy breakfast pancakes',
      },
      tomatoSoup: {
        name: 'Tomato Soup',
        description: 'Simple and warming',
      },
      garlicNaan: {
        name: 'Garlic Naan',
        description: 'Soft flatbread from the pan',
      },
    },
  },
  recipes: {
    title: 'Recipes',
    newRecipe: 'New recipe',
    loading: 'Loading recipes…',
    empty: 'No recipes yet.',
    updatedOn: 'Updated {{date}}',
    detailTitle: 'Recipe detail',
    detailComingSoon:
      'Detail view for recipe <code>{{recipeId}}</code> — coming in a later iteration.',
  },
  recipeForm: {
    title: 'New recipe',
    intro:
      'Name it, show it off, and lay out what goes in — section by section.',
    namePlaceholder: 'Weeknight tomato pasta',
    imageUrl: 'Image URL (optional)',
    description: 'Description',
    descriptionPlaceholder: 'What makes this one worth cooking?',
    addSection: 'Add section',
    save: 'Save recipe',
    section: 'Section {{number}}',
    sectionPlaceholder: 'Dough, Sauce, Topping…',
    removeSection: 'Remove section',
    addIngredient: 'Add ingredient',
    removeIngredient: 'Remove ingredient',
    ingredient: 'Ingredient',
    amount: 'Amount',
    unit: 'Unit',
    note: 'Note (optional)',
    notePlaceholder: 'finely chopped',
    errors: {
      amountMissing: 'Amount is required',
      amountNotPositive: 'Amount must be greater than 0',
      descriptionMissing: 'Description is required',
      imageUrlInvalid: 'Must start with http:// or https://',
      ingredientGone:
        'One of the picked ingredients no longer exists. Refresh the picker and try again.',
      ingredientMissing: 'Pick an ingredient',
      ingredientsMissing: 'Add at least one ingredient',
      nameMissing: 'Name is required',
      sectionNameMissing: 'Section name is required',
      sectionsMissing: 'Add at least one section',
      unitMissing: 'Unit is required',
    },
  },
  ingredientPicker: {
    placeholder: 'Search an ingredient…',
    list: 'Ingredients',
    add: 'Add “{{name}}”',
    adding: 'Adding…',
    noMatches: 'No matches.',
    stillSearching: 'Still searching…',
  },
  ingredients: {
    title: 'Ingredients',
    intro:
      'Everything the pantry knows about. Search it, or add what is missing.',
    loading: 'Loading ingredients…',
    searchLabel: 'Search or add an ingredient',
    searchPlaceholder: 'Search or add an ingredient…',
    add: 'Add {{name}}',
    newIngredient: 'New ingredient',
    noMatches: 'Nothing matches “{{term}}”.',
    empty: 'The catalog is empty.',
  },
  ingredientForm: {
    newTitle: 'New ingredient',
    editTitle: 'Edit ingredient',
    intro:
      'The catalog stores a name today. The rest is laid out for when it stores more.',
    savedAs: 'Saved as {{name}}',
    namePlaceholder: 'Smoked paprika',
    photo: 'Photo',
    photoHint: 'Previewed here only — the catalog has nowhere to store it yet.',
    choosePhoto: 'Choose photo',
    defaultUnit: 'Default unit',
    defaultUnitHint:
      'Recipes carry their own unit per ingredient. This would only preselect it.',
    noDefaultUnit: 'No default',
    add: 'Add ingredient',
    save: 'Save changes',
    delete: 'Delete',
    confirmDelete: 'Confirm delete',
  },
  units: {
    g: 'g',
    kg: 'kg',
    ml: 'ml',
    l: 'l',
    tsp: 'tsp',
    tbsp: 'tbsp',
    cup: 'cup',
    piece: 'piece',
    pinch: 'pinch',
  },
  success: {
    ingredientAdded: 'Ingredient added',
    ingredientDeleted: 'Ingredient deleted',
    ingredientUpdated: 'Ingredient updated',
    recipeAdded: 'Recipe added',
  },
  errors: {
    conflict: 'That change conflicts with what the server already holds.',
    ingredientAlreadyExists: 'That name is already taken.',
    ingredientInUse: 'A recipe uses this ingredient, so it cannot be deleted.',
    notFound: 'The requested resource was not found.',
    rejected: 'The request could not be completed.',
    serverFailed: 'The server ran into a problem. Please try again later.',
    unexpected: 'Something went wrong. Please try again.',
    unreachable:
      'Cannot reach the server. Check your connection and try again.',
  },
} as const

type SameKeys<Texts> = {
  [Key in keyof Texts]: Texts[Key] extends string
    ? string
    : SameKeys<Texts[Key]>
}

export type Translation = SameKeys<typeof en>
