/** Fails fast with a clear message if a required variable is missing. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is missing. Add it to .env (local) or GitHub Secrets (CI).`);
  return value;
}
