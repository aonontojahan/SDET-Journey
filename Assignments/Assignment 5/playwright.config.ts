import { defineConfig, devices } from '@playwright/test';

const isSmokeRun = process.argv.some(arg => arg.includes('@smoke'));

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  grep: isSmokeRun ? /@smoke/ : undefined,
  use: {
    baseURL: 'https://dmoneyportal.roadtocareer.net',
    trace: 'on-first-retry',
    headless: false,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});