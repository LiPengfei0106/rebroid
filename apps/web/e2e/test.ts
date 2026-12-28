import { test as base, type Page } from '@playwright/test'

/**
 * Waits until React has taken over the buttons of the page and its first effects have run. A click before that does
 * nothing, which a slow machine shows as a menu or a dialog that never opens.
 */
const waitUntilInteractive = async (page: Page) => {
  await page.waitForFunction(() =>
    [...document.querySelectorAll('button')].every(button =>
      Object.keys(button).some(key => key.startsWith('__reactProps$'))
    )
  )
  await page.evaluate(() => new Promise<void>(resolve => requestIdleCallback(() => resolve(), { timeout: 2000 })))
}

export const test = base.extend({
  page: async ({ page }, run) => {
    const goto = page.goto.bind(page)
    const reload = page.reload.bind(page)
    // A test that names the moment to wait for looks at the page while it loads.
    page.goto = async (url, options) => {
      const response = await goto(url, options)
      if (!options?.waitUntil) await waitUntilInteractive(page)
      return response
    }
    page.reload = async options => {
      const response = await reload(options)
      if (!options?.waitUntil) await waitUntilInteractive(page)
      return response
    }
    await run(page)
  }
})
