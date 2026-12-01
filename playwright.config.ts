import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  retries: isCI ? 1 : 0,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: process.env.GITLAB_URL || 'https://gitlab.com',
    headless: isCI,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    // 1. Logs in once with MFA and saves the session
    { name: 'setup', testMatch: /auth\.setup\.ts/ },
    // 2. Reuses the saved session - no MFA needed
    {
      name: 'chromium',
      dependencies: ['setup'],
      testMatch: /.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'], storageState: '.auth/gitlab-user.json' },
    },
  ],
});
