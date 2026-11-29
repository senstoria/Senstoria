export function normalizeUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidUsername(value: string): boolean {
  return /^[a-z][a-z0-9_]{2,19}$/.test(value);
}

/** Stage all writes in order inside the caller's transaction. */
export function stageUsernameChange(
  username: string,
  previous: string | undefined,
  writes: {
    claim: (username: string) => void;
    updateProfile: (username: string) => void;
    release: (username: string) => void;
  },
): void {
  if (username === previous) return;
  writes.claim(username);
  writes.updateProfile(username);
  if (previous) writes.release(previous);
}
