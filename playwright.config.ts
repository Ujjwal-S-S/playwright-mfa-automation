import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

const isCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,

  // No retries: repeated login attempts can trigger bot protection
  // and reused TOTP codes are rejected.
  retries: 0,
  workers: 1,

  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    // Environment-driven host. Page Objects contain relative routes only.
    baseURL: process.env.GITLAB_URL ?? 'https://gitlab.com',
    screenshot: 'only-on-failure',

    // Traces record typed values (password, OTP). Keep them local only,
    // never in CI reports that get uploaded as artifacts.
    trace: isCI ? 'off' : 'retain-on-failure',
  },

  projects: [
    // Logs in once with MFA and saves the session
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    // Reuses the saved session, so these tests skip MFA
    {
      name: 'chromium',
      dependencies: ['setup'],
      testMatch: /.*\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/gitlab-user.json',
      },
    },
  ],
});
