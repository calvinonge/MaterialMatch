import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests',
  testMatch: '**/*.spec.ts',
  workers: 1,
  webServer: process.env.TEST_URL
    ? undefined
    : { command: 'bash scripts/qa.sh', url: 'http://127.0.0.1:3001/api/state', timeout: 120000 },
  timeout: 60000,
  expect: { timeout: 10000 },
  use: {
    baseURL: process.env.TEST_URL || 'http://localhost:3001',
    launchOptions: {
      executablePath: process.env.CHROME_PATH || '/usr/bin/google-chrome',
      args: ['--no-sandbox'],
    },
    trace: 'retain-on-failure',
  },
})
