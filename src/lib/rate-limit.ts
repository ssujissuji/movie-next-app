import { logger } from './logger';

interface AttemptRecord {
  count: number;
  firstAttempt: number;
}

const attempts = new Map<string, AttemptRecord>();
const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

export function checkLoginRateLimit(identifier: string): {
  allowed: boolean;
  remaining: number;
  retryAfterMs: number;
} {
  const now = Date.now();
  const record = attempts.get(identifier);

  if (record && now - record.firstAttempt > WINDOW_MS) {
    attempts.delete(identifier);
  }

  const current = attempts.get(identifier);

  if (current && current.count >= MAX_ATTEMPTS) {
    const retryAfterMs = WINDOW_MS - (now - current.firstAttempt);
    logger.warn(`[Rate Limit] 차단됨: ${identifier}, ${retryAfterMs}ms 후 해제`);
    return { allowed: false, remaining: 0, retryAfterMs };
  }

  return {
    allowed: true,
    remaining: MAX_ATTEMPTS - (current?.count ?? 0),
    retryAfterMs: 0,
  };
}

export function recordFailedAttempt(identifier: string): void {
  const now = Date.now();
  const record = attempts.get(identifier);
  attempts.set(identifier, {
    count: (record?.count ?? 0) + 1,
    firstAttempt: record?.firstAttempt ?? now,
  });
}

export function resetLoginRateLimit(identifier: string): void {
  attempts.delete(identifier);
}
