import { Page, Locator, expect } from '@playwright/test';
import { getFreshOtp } from '../utils/totp';

export class LoginPage {
  readonly page: Page;
  readonly username: Locator;
  readonly password: Locator;
  readonly signInButton: Locator;
  readonly otpField: Locator;
  readonly verifyButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.locator('#user_login');
    this.password = page.locator('#user_password');
    this.signInButton = page.getByRole('button', { name: /sign in/i });
    this.otpField = page.locator('#user_otp_attempt');
    this.verifyButton = page.getByRole('button', { name: /verify code/i });
  }

  async goto() {
    await this.page.goto('/users/sign_in');
  }

  async enterCredentials(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.signInButton.click();
    await expect(this.otpField).toBeVisible({ timeout: 30_000 });
  }

  async enterOtp(code?: string) {
    const otp = code ?? (await getFreshOtp());
    await this.otpField.fill(otp);
    await this.verifyButton.click();
  }

  /** Full login: credentials + MFA. Retries once if the code expired between generate and submit. */
  async loginWithMfa(username: string, password: string) {
    await this.goto();
    await this.enterCredentials(username, password);
    await this.enterOtp();

    await this.page.waitForLoadState('domcontentloaded');
    if (await this.otpField.isVisible()) {
      await this.enterOtp();
    }
    await expect(this.page).not.toHaveURL(/users\/sign_in/, { timeout: 30_000 });
  }
}
