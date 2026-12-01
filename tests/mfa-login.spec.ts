import { test, expect } from '../fixtures/testFixtures';
import { requireEnv } from '../utils/env';

test.describe('GitLab MFA login', () => {
  // Start logged out so the MFA step is shown
  test.use({ storageState: { cookies: [], origins: [] } });

  test('login fails with invalid TOTP', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.enterCredentials(requireEnv('GITLAB_USERNAME'), requireEnv('GITLAB_PASSWORD'));

    await expect(loginPage.otpInput).toBeVisible();

    await loginPage.enterOtp('000000');

    await expect(loginPage.invalidOtpMessage).toBeVisible();
    await expect(page).toHaveURL(/users\/sign_in/);
  });
});
