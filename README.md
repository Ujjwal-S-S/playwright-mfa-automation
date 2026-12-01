# Playwright TOTP MFA Automation

Playwright + TypeScript framework demonstrating **TOTP-based MFA automation**,
**authenticated-state reuse** and **secure CI secret management**, using a GitLab
practice account.

## Problem

Authenticator-app MFA blocks UI automation: the 6-digit code is on a phone and
changes every 30 seconds.

## Solution

Authenticator apps generate codes from a shared **TOTP secret** and the current
time. The framework uses the same secret with `otplib` to generate the code at
runtime. It doesn't automate the authenticator app; it implements the same
TOTP algorithm.

```
Username + Password -> MFA step -> otplib(TOTP_SECRET) -> 6-digit code -> Logged in
                                                                  |
                                                          storageState saved
                                                                  |
                                                  Other tests reuse the session
```

## Project structure

```
fixtures/testFixtures.ts     Provides Page Objects to tests
pages/LoginPage.ts           Login + MFA locators and actions
tests/auth.setup.ts          Valid MFA login, saves session
tests/mfa-login.spec.ts      Invalid TOTP is rejected
tests/session-reuse.spec.ts  Uses the saved session (no MFA)
utils/totp.ts                TOTP generation and expiry handling
utils/env.ts                 Environment variable validation
scripts/print-otp.ts         Local-only OTP check
.github/workflows/           CI pipeline (manual trigger)
```

## Design decisions

- **Page Object Model.** `LoginPage` owns locators and actions. Assertions stay
  in the tests.
- **Fixtures.** Page Objects are injected through a custom fixture. There's no
  automatic navigation, because not every test should go through the login page.
- **Environment-driven URL.** The host comes from `GITLAB_URL` via Playwright's
  `baseURL`. Page Objects contain relative routes only.
- **TOTP as a utility.** Code generation has nothing to do with the UI, so it
  lives in `utils/`.
- **Log in once.** The setup project performs MFA once and saves `storageState`.
  Other tests reuse it.
- **No duplicate valid login.** The setup step is the valid-login test. A second
  valid login in the same 30-second window would reuse the same code, which
  GitLab can reject.
- **No retries.** `retries: 0`. Repeated login attempts can trigger bot
  protection.
- **Expiry handling.** If the current code has under 5 seconds left, the
  framework waits for the next one before submitting. This is preventive
  timing, not a retry.

## Bot protection

GitLab.com may show a CAPTCHA or other human-verification check. The framework
**detects it, fails immediately with a clear message, and never retries or
bypasses it**. To continue, run locally in debug mode and complete the check
manually:

```
npm run test:debug
```

## Security

| Item | Where it lives |
|---|---|
| Username, password, TOTP secret | `.env` locally, GitHub Actions secrets in CI |
| `.env` | Git-ignored, never committed |
| `.auth/` (session cookies) | Git-ignored, never uploaded as an artifact |
| Playwright traces | Local only, disabled in CI because they record typed values |
| OTP debug output | Local only, the script refuses to run in CI |

Use a dedicated practice/test account only. In real projects, use a test account
approved by the security team and keep secrets in a vault or CI secrets.

## Local setup

```
npm install
npx playwright install chromium
cp .env.example .env     # then fill in your values
```

## Running tests

```
npm test                 # run all tests
npm run test:headed      # watch the browser
npm run test:debug       # step through with Playwright Inspector
npm run report           # open the HTML report
npm run typecheck        # TypeScript check
```

## Troubleshooting

**OTP doesn't match the authenticator app.** Run `npm run otp` and compare.
Check the secret and make sure your system clock is synced.

**Bot protection appears.** Run `npm run test:debug` and complete the check
manually.

**A locator stopped working.** Find the current one with
`npx playwright codegen https://gitlab.com/users/sign_in`, then update
`LoginPage.ts`.

## CI/CD

Add these repository secrets under **Settings → Secrets and variables → Actions**:

- `GITLAB_USERNAME`
- `GITLAB_PASSWORD`
- `TOTP_SECRET`

Run the workflow from the **Actions** tab. It's manual-only, uses read-only
permissions and uploads the HTML report only.

## Known limitations

- GitLab.com may show bot protection to logins from CI runners, so CI runs can
  fail even when the framework works locally.
- Locators depend on GitLab's current sign-in page.

## Future improvements

- Run against a self-hosted GitLab in Docker to avoid bot protection in CI.
- Add API-level checks alongside the UI flow.
