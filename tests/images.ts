import type { Page } from '@playwright/test'

// Include even offscreen and duplicate frames in full-page screenshots and image checks.
export async function decodePageImages(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await Promise.all(
      [...document.images].map((image) => {
        if (image.loading === 'lazy') image.loading = 'eager'
        return image.decode()
      })
    )
  })
}
