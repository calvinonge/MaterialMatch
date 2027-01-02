import { decodePageImages } from './images'
import { AxeBuilder } from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'

test.use({ viewport: { width: 1280, height: 900 }, reducedMotion: 'reduce' })

async function audit(page: Page, name: string) {
  await test.step(name, async () => {
    await decodePageImages(page)
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect
      .soft(
        violations.map((issue) => ({
          id: issue.id,
          targets: issue.nodes.map((node) => node.target),
          message: issue.nodes[0]?.failureSummary,
        })),
        name
      )
      .toEqual([])
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect.soft(overflow, name + ' horizontal scroll').toBeLessThanOrEqual(1)
  })
}

async function visit(page: Page, path: string, name: string) {
  await page.goto(path)
  await page.locator('main h1, main h2, main [role="alert"]').first().waitFor()
  await audit(page, name)
}

async function identify(page: Page, id: 'supplier' | null) {
  const res = await page.request.post('/api/demo', { data: { id } })
  expect(res.ok()).toBeTruthy()
}

test('keyboard, focus, loading, filters and demo sign-in', async ({ page }) => {
  let release!: () => void
  const ready = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(
    '**/api/state',
    async (route) => {
      await ready
      await route.continue()
    },
    { times: 1 }
  )
  await page.goto('/')
  try {
    await page.getByRole('status', { name: 'Loading materials' }).waitFor()
    await audit(page, 'Loading inventory')
  } finally {
    release()
  }
  await page.getByRole('heading', { name: 'Browse materials' }).waitFor()
  await audit(page, 'Desktop browse')
  await page.keyboard.press('Tab')
  const focus = page.locator(':focus-visible')
  await expect(focus).toHaveCount(1)
  await expect(focus).toHaveCSS('outline-style', 'solid')
  const filters = page.getByRole('button', { name: 'Filters', exact: true })
  await filters.focus()
  await page.keyboard.press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await audit(page, 'Filter dialog')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(filters).toBeFocused()
  await page.getByRole('button', { name: 'Save Birch plywood', exact: true }).click()
  await expect(dialog).toBeVisible()
  await audit(page, 'Sign-in from Save')
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
})

test('narrow screens, access checks, buyer and supplier routes', async ({ page }) => {
  test.setTimeout(120_000)
  await page.setViewportSize({ width: 320, height: 640 })
  await visit(page, '/', 'Phone browse')
  await expect(page.locator('.item .photo').first()).toBeInViewport({ ratio: 0.45 })
  await visit(page, '/?q=nosuchthing', 'Empty results')
  await visit(page, '/?category=Wood&width=400&length=600&thickness=18&count=2', 'Dimension filters')
  await visit(page, '/material/birch', 'Mixed bundle detail')
  await page.getByRole('button', { name: 'Show photo 2' }).click()
  await page.getByRole('button', { name: 'Request pickup' }).click()
  await page.getByRole('dialog').waitFor()
  await audit(page, 'Sign-in from request')
  await page.getByRole('button', { name: 'Continue' }).click()
  await page.getByRole('heading', { name: 'Review your pickup' }).waitFor()
  await audit(page, 'Restored review after sign-in')
  await page.keyboard.press('Escape')
  await visit(page, '/saved', 'Saved materials')
  await visit(page, '/new', 'Business onboarding')
  await visit(page, '/material/cotton', 'Pack detail')
  await visit(page, '/material/missing', 'Unknown listing')
  await visit(page, '/nowhere', 'Unknown route')
  await visit(page, '/pickups', 'Buyer pickups')
  await identify(page, 'supplier')
  await visit(page, '/sell', 'Supplier workspace')
  await visit(page, '/new', 'Listing editor')
  await visit(page, '/edit/birch', 'Edit existing listing')
  await visit(page, '/duplicate/birch', 'Duplicate listing')
  await visit(page, '/edit/cotton', 'Editing another workshop’s listing denied')
  await identify(page, null)
  await visit(page, '/pickups', 'Signed-out pickups')
  await visit(page, '/new', 'Signed-out listing editor')
})

test('network failure has an accessible retry', async ({ page }) => {
  await page.route('**/api/state', (route) =>
    route.fulfill({
      status: 500,
      json: { error: 'Offline test' },
    })
  )
  await visit(page, '/', 'Failed inventory request')
  await page.unroute('**/api/state')
  await page.getByRole('button', { name: 'Retry' }).click()
  await expect(page.getByRole('heading', { name: 'Browse materials' })).toBeVisible()
})

test('landing page connects maker and workshop journeys to current inventory', async ({ page }) => {
  const errors: string[] = []
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('pageerror', (err) => errors.push(err.message))
  await visit(page, '/', 'Landing feature')
  const feature = page.getByRole('region', { name: 'Material collections' })
  const next = feature.getByRole('button', { name: 'Next feature' })
  for (const title of ['Explore wood', 'Explore fabric', 'Explore paper']) {
    await next.click()
    await expect(feature.getByRole('button', { name: title })).toBeVisible()
    await audit(page, title)
  }
  await next.click()
  await feature.getByRole('button', { name: 'How it works' }).click()
  await expect(page).toHaveURL(/\/about$/)
  await expect(page.getByRole('heading', { name: 'Check the fit' })).toBeVisible()
  await audit(page, 'Buyer guide')
  await page.getByRole('button', { name: 'For suppliers' }).click()
  await expect(page.getByRole('heading', { name: 'Set up your workshop' })).toBeVisible()
  await audit(page, 'Supplier guide')
  await page.getByRole('button', { name: 'Start a listing' }).click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: /Wood.*listings/i }).click()
  await expect(page).toHaveURL(/\/browse\?category=Wood$/)
  await expect(page.getByRole('button', { name: 'Wood', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true'
  )
  await expect(page.locator('.item')).toHaveCount(15)
  await audit(page, 'Linked inventory')
  await page.getByRole('banner').getByRole('link', { name: 'MaterialMatch' }).click()
  await feature.getByRole('button', { name: 'Previous feature' }).click()
  await feature.getByRole('button', { name: 'Explore paper' }).click()
  await expect(page).toHaveURL(/\/browse\?category=Paper$/)
  await page.setViewportSize({ width: 320, height: 690 })
  await visit(page, '/about', 'Narrow landing page')
  await page.getByRole('button', { name: 'Shop materials' }).click()
  await expect(page).toHaveURL(/\/browse$/)
  await expect(page.locator('.item')).toHaveCount(45)
  expect(errors).toEqual([])
})

test('reduced motion gives keyboard access to both photo rows without duplicates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/about')
  const section = page.getByRole('region', { name: 'Small scraps. Big dreams.' })
  await expect(section.getByRole('img')).toHaveCount(12)
  await expect(section.getByRole('button', { name: 'Pause gallery' })).toBeHidden()
  await expect(section.locator('.ticker').first()).toHaveCSS('animation-name', 'none')
  await section.getByRole('link', { name: 'Find materials' }).focus()
  const groups = section.getByRole('group')
  await expect(groups).toHaveCount(2)
  for (const group of await groups.all()) {
    await page.keyboard.press('Tab')
    await expect(group).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect.poll(() => group.evaluate((row) => row.scrollLeft)).toBeGreaterThan(0)
  }
  await audit(page, 'Keyboard-scrolled gallery')
})

test('art showcase moves oppositely, pauses, and opens current stock', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/about')
  const section = page.getByRole('region', { name: 'Small scraps. Big dreams.' })
  const gallery = section.locator('.craft-gallery')
  const strips = section.locator('.ticker')
  const positions = () => strips.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().left))
  await expect(section).toBeVisible()
  await expect(section).toHaveCSS('overflow', 'hidden')
  await expect(page.locator('.shipped-with-framer-root')).toHaveCSS('isolation', 'isolate')
  for (const [width, wide, narrow, duration] of [
    [390, 404, 127, '55.1s'],
    [1024, 528, 166, '71.4s'],
    [1440, 700, 220, '94s'],
  ] as const) {
    await page.setViewportSize({ width, height: 900 })
    await gallery.scrollIntoViewIfNeeded()
    await expect(strips.first()).toHaveCSS('animation-duration', duration)
    await expect(gallery.locator('.wide').first()).toHaveCSS('width', wide + 'px')
    await expect(gallery.locator('.narrow').first()).toHaveCSS('width', narrow + 'px')
    for (const row of await strips.all()) {
      const size = await row.evaluate((el) => el.firstElementChild!.getBoundingClientRect().width)
      expect(size).toBe(3 * (wide + narrow) + 60)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await expect(gallery).toHaveAttribute('data-paused', 'false')
  const [top, bottom] = await positions()
  await expect
    .poll(async () => {
      const [a, b] = await positions()
      return a < top && b > bottom
    })
    .toBeTruthy()
  await section.getByRole('button', { name: 'Pause gallery' }).click()
  await expect(strips.first()).toHaveCSS('animation-play-state', 'paused')
  const paused = await positions()
  await audit(page, 'Paused art showcase')
  expect(await positions()).toEqual(paused)
  await section.getByRole('button', { name: 'Play gallery' }).click()
  await expect.poll(async () => (await positions())[0]).toBeLessThan(paused[0])
  await section.getByRole('link', { name: 'Find materials' }).click()
  await expect(page).toHaveURL(/\/browse$/)
  await expect(page.locator('.item')).toHaveCount(45)
  await expect(section).toHaveCount(0)
  await page.goto('/')
  await expect(section).toHaveCount(1)
  await page.getByRole('searchbox').fill('birch')
  await expect(section).toHaveCount(0)
})
