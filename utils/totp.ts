import { authenticator } from 'otplib';
import { requireEnv } from './env';

/** Reads the TOTP secret and removes spaces (GitLab shows the key in groups of 4). */
export function getSecret(): string {
  return requireEnv('TOTP_SECRET').replace(/\s+/g, '').toUpperCase();
}

/** Generates the same 6-digit code that Microsoft Authenticator shows. */
export function generateOtp(): string {
  return authenticator.generate(getSecret());
}

/** Seconds left before the current code expires (codes change every 30s). */
export function secondsRemaining(): number {
  return authenticator.timeRemaining();
}

/** If the code is about to expire, wait for the next one so it doesn't expire mid-submit. */
export async function getFreshOtp(minSeconds = 5): Promise<string> {
  const remaining = secondsRemaining();
  if (remaining < minSeconds) {
    await new Promise((r) => setTimeout(r, (remaining + 1) * 1000));
  }
  return generateOtp();
}
