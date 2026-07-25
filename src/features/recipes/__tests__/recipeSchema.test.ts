/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import { describe, expect, it } from 'vitest'
import {
  recipeSchema,
  toCreateRequest,
  type RecipeFormValues,
} from '../recipeSchema'

const parse = (values: unknown) => recipeSchema.safeParse(values)

function validValues(): RecipeFormValues {
  return {
    name: 'Tomato pasta',
    imageUrl: 'https://example.com/pasta.jpg',
    description: 'Weeknight staple',
    sections: [
      {
        name: 'Base',
        ingredients: [
          { ingredientId: 'abc', amount: '2', unit: 'g', note: '' },
        ],
      },
    ],
  }
}

describe('recipeSchema', () => {
  it('accepts a valid recipe', () => {
    expect(parse(validValues()).success).toBe(true)
  })

  it('rejects a name over 255 characters', () => {
    const values = { ...validValues(), name: 'x'.repeat(256) }
    expect(parse(values).success).toBe(false)
  })

  it('rejects an image URL that does not start with http(s)', () => {
    const values = { ...validValues(), imageUrl: 'ftp://example.com/x.jpg' }
    const result = parse(values)
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe(
        'Must start with http:// or https://',
      )
    }
  })

  it('accepts a blank image URL and omits it from the request', () => {
    const values = { ...validValues(), imageUrl: '  ' }
    expect(parse(values).success).toBe(true)
    expect(toCreateRequest(values).imageUrl).toBeUndefined()
  })

  it('accepts http and https image URLs', () => {
    for (const imageUrl of [
      'http://example.com/x.jpg',
      'https://example.com/x.jpg',
    ]) {
      expect(parse({ ...validValues(), imageUrl }).success).toBe(true)
    }
  })

  it('rejects a zero or negative amount', () => {
    const withAmount = (amount: string) => {
      const values = validValues()
      values.sections[0].ingredients[0].amount = amount
      return parse(values).success
    }
    expect(withAmount('0')).toBe(false)
    expect(withAmount('-1')).toBe(false)
    expect(withAmount('2')).toBe(true)
  })

  it('requires at least one section and one ingredient', () => {
    expect(parse({ ...validValues(), sections: [] }).success).toBe(false)
    const noIngredients = validValues()
    noIngredients.sections[0].ingredients = []
    expect(parse(noIngredients).success).toBe(false)
  })
})

describe('toCreateRequest', () => {
  it('casts amount to a number and drops an empty note', () => {
    const request = toCreateRequest(validValues())
    const ingredient = request.sections[0].ingredients[0]
    expect(ingredient.amount).toBe(2)
    expect(ingredient.note).toBeUndefined()
  })

  it('keeps and trims a non-empty note', () => {
    const values = validValues()
    values.sections[0].ingredients[0].note = '  finely chopped  '
    const request = toCreateRequest(values)
    expect(request.sections[0].ingredients[0].note).toBe('finely chopped')
  })

  it('trims the top-level text fields', () => {
    const values = { ...validValues(), name: '  Pasta  ' }
    expect(toCreateRequest(values).name).toBe('Pasta')
  })
})
