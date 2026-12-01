import { test as setup, expect } from '../fixtures/testFixtures';
import { requireEnv } from '../utils/env';

const authFile = '.auth/gitlab-user.json';

// This is also the "valid MFA login" test: it must pass before any other test runs.
setup('login succeeds with valid TOTP and saves session', async ({ page, loginPage }) => {
  await loginPage.loginWithMfa(requireEnv('GITLAB_USERNAME'), requireEnv('GITLAB_PASSWORD'));

  // Wait for login to complete before saving the session
  await expect(page).not.toHaveURL(/users\/sign_in/, { timeout: 30_000 });

  await page.context().storageState({ path: authFile });
});
