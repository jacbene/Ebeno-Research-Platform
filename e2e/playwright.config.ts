import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: 'list',
  workers: 1,
  timeout: 30_000,
  use: {
    baseURL: 'http://frontend',
    browserName: 'chromium',
    headless: true,
  },
});
