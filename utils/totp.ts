import { authenticator } from 'otplib';
import { requireEnv } from './env';

/** Reads the TOTP secret. GitLab shows it in groups of 4, so spaces are removed. */
export function getSecret(): string {
  return requireEnv('TOTP_SECRET').replace(/\s+/g, '').toUpperCase();
}

/** Generates the current 6-digit TOTP code. */
export function generateOtp(): string {
  return authenticator.generate(getSecret());
}

/** Seconds left before the current code expires (codes change every 30s). */
export function secondsRemaining(): number {
  return authenticator.timeRemaining();
}

/**
 * Returns a code with enough lifetime left to be submitted.
 * If the current code is about to expire, waits for the next window.
 * This is preventive timing, not a retry.
 */
export async function getFreshOtp(minSeconds = 5): Promise<string> {
  const remaining = secondsRemaining();
  if (remaining < minSeconds) {
    await new Promise((resolve) => setTimeout(resolve, (remaining + 1) * 1000));
  }
  return generateOtp();
}
