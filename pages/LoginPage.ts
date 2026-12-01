import { Page, Locator } from '@playwright/test';
import { getFreshOtp } from '../utils/totp';

/**
 * GitLab sign-in page.
 * Owns locators and actions only. Assertions live in the tests.
 */
export class LoginPage {
  private readonly loginPath = '/users/sign_in';

  readonly page: Page;

  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;

  readonly otpInput: Locator;
  readonly verifyButton: Locator;

  readonly botProtectionMessage: Locator;
  readonly invalidOtpMessage: Locator;

  constructor(page: Page) {
    this.page = page;

    this.usernameInput = page.locator('#user_login');
    this.passwordInput = page.locator('#user_password');
    this.signInButton = page.getByRole('button', { name: /sign in/i });

    this.otpInput = page.locator('#user_otp_attempt');
    this.verifyButton = page.getByRole('button', { name: /verify code/i });

    this.botProtectionMessage = page
      .getByText(/verify you are human|captcha|verification challenge|confirm you are human/i)
      .first();
    this.invalidOtpMessage = page.getByText(/invalid two-factor code/i);
  }

  async goto(): Promise<void> {
    await this.page.goto(this.loginPath);
  }

  /** Submits username and password, then waits for the MFA step (or a bot check). */
  async enterCredentials(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.signInButton.click();

    await this.waitForMfaStep();
  }

  /**
   * Waits for whichever appears first: the OTP field or a bot check.
   * Bot checks are detected, never bypassed, and never retried.
   */
  async waitForMfaStep(): Promise<void> {
    await this.otpInput.or(this.botProtectionMessage).first().waitFor({ timeout: 30_000 });

    if (await this.botProtectionMessage.isVisible()) {
      throw new Error(
        [
          'Bot protection detected.',
          'Automatic retry is disabled and the check is not bypassed.',
          '',
          'Run locally using: npm run test:debug',
          'Complete the verification manually, then continue the test.',
        ].join('\n'),
      );
    }
  }

  /** Enters the given code, or generates a fresh TOTP code if none is passed. */
  async enterOtp(otp?: string): Promise<void> {
    const code = otp ?? (await getFreshOtp());
    await this.otpInput.fill(code);
    await this.verifyButton.click();
  }

  /** Full sign-in journey: navigate, credentials, MFA. */
  async loginWithMfa(username: string, password: string): Promise<void> {
    await this.goto();
    await this.enterCredentials(username, password);
    await this.enterOtp();
  }
}
