import type { Locator, Page } from '@playwright/test'

const isTouch = (page: Page) => page.evaluate(() => matchMedia('(pointer: coarse)').matches)

/** The strip above a narrow list on a touch screen. A wide table shows its checkboxes and hides the strip. */
const touchStrip = async (page: Page, scope: Page | Locator) => {
  if (!(await isTouch(page))) return null
  const strip = scope.locator('[data-slot="data-grid-touch-selection"]')
  await strip.waitFor({ state: 'attached' })
  return (await strip.isVisible()) ? strip : null
}

/** On touch screens, the checkboxes of a narrow list appear only after Select; a mouse sees them straight away. */
export const startSelecting = async (page: Page, scope: Page | Locator = page) => {
  const strip = await touchStrip(page, scope)
  await strip?.getByRole('button', { name: 'Select', exact: true }).click()
}

/** Leaves touch selection mode, clearing any selection. */
export const stopSelecting = async (page: Page, scope: Page | Locator = page) => {
  const strip = await touchStrip(page, scope)
  await strip?.getByRole('button', { name: 'Done', exact: true }).click()
}
