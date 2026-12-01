/** Returns a required environment variable or fails with a clear message. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is missing. Add it to .env (local) or GitHub Secrets (CI).`);
  }
  return value;
}
