# Playwright MFA Automation (TOTP) - GitLab

End-to-end automation of a login protected by **authenticator-app MFA**, built with
**Playwright + TypeScript**. The test generates the same 6-digit code as an authenticator
app, so it runs without a phone.

## The problem
MFA blocks UI automation: the 6-digit code is on a phone and changes every 30 seconds.

## The approach
Authenticator apps generate codes from a shared **TOTP secret** + the current time.
The test uses the same secret with `otplib` to generate the code at runtime.

```
Username + Password -> MFA page -> otplib(TOTP_SECRET) -> 6-digit code -> Logged in
```

## Features
- **Page Object Model** - `pages/LoginPage.ts`
- **Log in once, reuse session** - setup project saves `storageState`; other tests skip MFA
- **Code expiry handling** - waits for a fresh code near the end of the 30s window, retries once
- **Negative test** - invalid code is rejected
- **CI** - GitHub Actions with repository secrets, HTML report uploaded as an artifact
- **No secrets in the repo** - `.env` and `.auth/` are git-ignored

## Project structure
```
pages/LoginPage.ts           Page object for login + MFA
tests/auth.setup.ts          Logs in once, saves session
tests/mfa-login.spec.ts      Valid + invalid MFA code tests
tests/session-reuse.spec.ts  Uses saved session (no MFA)
utils/totp.ts                OTP generation
utils/env.ts                 Env variable validation
scripts/print-otp.ts         Prints current OTP to verify the secret
.github/workflows/           CI pipeline
```

## Run locally
```
npm install
npx playwright install chromium
cp .env.example .env     # fill in your values
npm run otp              # should match your authenticator app
npm test
npm run report
```

## Run in CI
Add repository secrets `GITLAB_USERNAME`, `GITLAB_PASSWORD`, `TOTP_SECRET`,
then run the workflow from the **Actions** tab.

## Security notes
- Uses a personal practice account only.
- In real projects, use a dedicated test account approved by the security team,
  and keep the secret in a vault or CI secrets.

## Known limitation
GitLab.com may show a bot check (CAPTCHA) for automated or CI logins. That is bot
protection, not MFA, and is outside the scope of this project.
