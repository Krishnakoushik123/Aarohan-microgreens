interface CachedSubmission {
  createdAt: number;
  orderReference: string;
  orderId: string;
  totalAmount?: number;
}

const TTL_MS = 5 * 60 * 1000;
const recentSubmissions = new Map<string, CachedSubmission>();

function pruneExpired(now: number) {
  for (const [key, entry] of recentSubmissions.entries()) {
    if (now - entry.createdAt > TTL_MS) {
      recentSubmissions.delete(key);
    }
  }
}

export function getCachedSubmission(
  scope: string,
  idempotencyKey?: string
): CachedSubmission | null {
  if (!idempotencyKey) return null;
  const now = Date.now();
  pruneExpired(now);
  return recentSubmissions.get(`${scope}:${idempotencyKey}`) ?? null;
}

export function setCachedSubmission(
  scope: string,
  idempotencyKey: string | undefined,
  value: Omit<CachedSubmission, "createdAt">
) {
  if (!idempotencyKey) return;
  const now = Date.now();
  pruneExpired(now);
  recentSubmissions.set(`${scope}:${idempotencyKey}`, {
    ...value,
    createdAt: now,
  });
}
