/// <reference types="node" />
import { defineConfig, devices } from '@playwright/test';

const isSmokeRun = process.argv.some((arg: string) => arg.includes('@smoke'));

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'html',
  timeout: 180000,
  expect: { timeout: 15000 },
  grep: isSmokeRun ? /@smoke/ : undefined,
  use: {
    baseURL: 'https://dmoneyportal.roadtocareer.net',
    trace: 'on-first-retry',
    headless: false,
    actionTimeout: 30000,
    navigationTimeout: 60000,
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});