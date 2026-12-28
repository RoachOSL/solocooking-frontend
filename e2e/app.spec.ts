/*
 * Copyright (c) 2026 dev.soloprogramming
 */

import type { Page } from '@playwright/test'
import { expect, test } from './test.ts'

function pageHeading(page: Page, name: string) {
  return page.getByRole('heading', { level: 1, name, exact: true })
}

async function expectNoSidewaysScroll(page: Page) {
  const { scrollWidth, clientWidth } = await page
    .locator('html')
    .evaluate(({ scrollWidth, clientWidth }) => ({ scrollWidth, clientWidth }))
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth)
}

test('walks through every page', async ({ page }) => {
  await page.goto('/')
  await expect(pageHeading(page, 'SoloCooking')).toBeVisible()
  await expectNoSidewaysScroll(page)

  await page.getByRole('link', { name: 'Browse recipes' }).click()
  await expect(pageHeading(page, 'Recipes')).toBeVisible()
  await expect(page.getByText('Apple Crumble')).toBeVisible()
  await expectNoSidewaysScroll(page)

  await page.getByRole('button', { name: 'Next' }).click()
  await expect(page.getByText('Page 2 of 2')).toBeVisible()
  await expect(page.getByText('Apple Crumble')).toBeHidden()
  await expectNoSidewaysScroll(page)

  await page.getByRole('link', { name: /Walnut Cookies/ }).click()
  await expect(pageHeading(page, 'Recipe detail')).toBeVisible()
  await expectNoSidewaysScroll(page)

  await page.getByRole('link', { name: 'Ingredients', exact: true }).click()
  await expect(pageHeading(page, 'Ingredients')).toBeVisible()
  await expect(page.getByRole('button', { name: 'almond flour' })).toBeVisible()
  await expectNoSidewaysScroll(page)
})

test('adds a recipe and finds it on the list', async ({ page }) => {
  await page.goto('/recipes/new')

  await page.getByLabel('Name').fill('Apple Bread')
  await page.getByLabel('Description').fill('For a slow Sunday morning.')
  await page.getByLabel('Section 1').fill('Dough')
  await page
    .getByRole('combobox', { name: 'Ingredient' })
    .pressSequentially('plain')
  await page.getByRole('option', { name: 'plain flour' }).click()
  await page.getByLabel('Amount').fill('500')
  await page.getByLabel('Unit').selectOption('g')
  await expectNoSidewaysScroll(page)
  await page.getByRole('button', { name: 'Save recipe' }).click()

  await expect(pageHeading(page, 'Recipes')).toBeVisible()
  await expect(page.getByText('Recipe added')).toBeVisible()
  await expect(page.getByRole('link', { name: /Apple Bread/ })).toBeVisible()
})

test('adds, renames and deletes an ingredient', async ({ page }) => {
  await page.goto('/ingredients')
  const search = page.getByRole('searchbox', {
    name: 'Search or add an ingredient',
  })
  const dialog = page.getByRole('dialog')

  await search.pressSequentially('Smoked Salt')
  await page.getByRole('button', { name: 'Add smoked salt' }).click()
  await dialog.getByRole('button', { name: 'Add ingredient' }).click()
  await expect(dialog).toBeHidden()

  await page.getByRole('button', { name: 'smoked salt', exact: true }).click()
  await dialog.getByLabel('Name').fill('smoked salt flakes')
  await dialog.getByRole('button', { name: 'Save changes' }).click()
  await expect(dialog).toBeHidden()

  await page.getByRole('button', { name: 'smoked salt flakes' }).click()
  await dialog.getByRole('button', { name: 'Delete' }).click()
  await dialog.getByRole('button', { name: 'Confirm delete' }).click()
  await expect(dialog).toBeHidden()
  await expect(
    page.getByRole('button', { name: 'smoked salt flakes' }),
  ).toBeHidden()
})

test.describe('in Polish', () => {
  test.use({ locale: 'pl-PL' })

  test('walks through every page and a failed form', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'pl')
    await expect(page.getByText('Zadanie dnia')).toBeVisible()
    await expectNoSidewaysScroll(page)

    await page.getByRole('link', { name: 'Przeglądaj przepisy' }).click()
    await expect(pageHeading(page, 'Przepisy')).toBeVisible()
    await expect(
      page.getByText(/^Zmieniony \d{1,2} \p{L}+ \d{4}$/u).first(),
    ).toBeVisible()
    await expectNoSidewaysScroll(page)

    await page.getByRole('link', { name: 'Nowy przepis' }).click()
    await expect(pageHeading(page, 'Nowy przepis')).toBeVisible()
    await page.getByRole('button', { name: 'Zapisz przepis' }).click()
    await expect(page.getByText('Podaj nazwę', { exact: true })).toBeVisible()
    await page.getByLabel('Jednostka').selectOption({ label: 'łyżka' })
    await expect(page.getByLabel('Jednostka')).toHaveValue('tbsp')
    await expectNoSidewaysScroll(page)

    await page.getByRole('link', { name: 'Składniki', exact: true }).click()
    await expect(pageHeading(page, 'Składniki')).toBeVisible()
    await page.getByRole('button', { name: 'Nowy składnik' }).click()
    await expect(
      page.getByRole('dialog', { name: 'Nowy składnik' }),
    ).toBeVisible()
    await expectNoSidewaysScroll(page)
  })

  test('keeps the chosen English after a reload', async ({ page }) => {
    await page.goto('/recipes')
    await page.getByRole('button', { name: 'EN – switch to English' }).click()
    await expect(pageHeading(page, 'Recipes')).toBeVisible()
    await page.reload()

    await expect(pageHeading(page, 'Recipes')).toBeVisible()
  })
})

test('keeps the chosen look after a reload', async ({ page }) => {
  await page.goto('/')
  const root = page.locator('html')
  await expect(root).toHaveClass(/dark/)

  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expect(root).not.toHaveClass(/dark/)
  await page.reload()

  await expect(pageHeading(page, 'SoloCooking')).toBeVisible()
  await expect(root).not.toHaveClass(/dark/)
})
