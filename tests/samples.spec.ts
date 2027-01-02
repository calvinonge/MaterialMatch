import { test, expect } from '@playwright/test'
import { sampleListings } from '../server/catalog'
import { decodePageImages } from './images'

test('public sample catalog can be browsed and priced without creating pickup requests', async ({ page }) => {
  const listings = sampleListings(new Date().toISOString())
  const posts: string[] = []
  await page.route('**/api/state', (route) =>
    route.fulfill({ json: { listings, user: null, profile: null, saved: [], buying: [], selling: [] } })
  )
  page.on('request', (r) => {
    if (r.method() === 'POST' && r.url().includes('/api/')) posts.push(r.url())
  })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.goto('/browse')
  await expect(page.locator('.sample-tag')).toHaveCount(45)
  await decodePageImages(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  for (const name of ['Wood', 'Paper', 'Fabric']) {
    await page.getByRole('button', { name, exact: true }).click()
    await expect(page.locator('.item')).toHaveCount(15)
  }
  await page.getByRole('heading', { name: 'Blue gingham cotton' }).click()
  await page.getByLabel('Quantity (packs)').fill('2')
  await page.getByRole('button', { name: 'Preview pickup' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('S$16')
  await expect(dialog).toContainText('won’t reserve stock')
  await expect(page.getByRole('button', { name: 'Confirm request' })).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Done' }).click()
  await page.getByRole('button', { name: 'More from this workshop' }).click()
  await expect(page.locator('.item')).toHaveCount(3)
  expect(posts).toEqual([])
})
