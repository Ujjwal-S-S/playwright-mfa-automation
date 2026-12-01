import { test, expect } from '@playwright/test';

// Uses the session saved by auth.setup.ts - no username, password or OTP needed
test('opens a logged-in page using the saved session', async ({ page }) => {
  await page.goto('/-/user_settings/profile');
  await expect(page).not.toHaveURL(/users\/sign_in/);
});
