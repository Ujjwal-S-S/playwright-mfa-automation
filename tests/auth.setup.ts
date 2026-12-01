import { test as setup } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { requireEnv } from '../utils/env';

const authFile = '.auth/gitlab-user.json';

setup('login with MFA and save session', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.loginWithMfa(requireEnv('GITLAB_USERNAME'), requireEnv('GITLAB_PASSWORD'));
  await page.context().storageState({ path: authFile });
});
