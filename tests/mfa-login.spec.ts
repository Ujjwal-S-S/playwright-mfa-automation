import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { requireEnv } from '../utils/env';

// Start logged out so these tests go through the MFA flow directly
test.describe('MFA login', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('logs in with a valid authenticator code', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.loginWithMfa(requireEnv('GITLAB_USERNAME'), requireEnv('GITLAB_PASSWORD'));
    await expect(page).not.toHaveURL(/users\/sign_in/);
  });

  test('rejects an invalid authenticator code', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.enterCredentials(requireEnv('GITLAB_USERNAME'), requireEnv('GITLAB_PASSWORD'));
    await loginPage.enterOtp('000000');
    await expect(page.getByText(/invalid two-factor code/i)).toBeVisible();
  });
});
