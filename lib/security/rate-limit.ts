interface BucketEntry {
  timestamps: number[];
}

const buckets = new Map<string, BucketEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetInSeconds: number;
}

export function checkRateLimit(
  namespace: string,
  identifier: string,
  maxPerMinute: number
): RateLimitResult {
  const now = Date.now();
  const windowMs = 60_000;
  const key = `${namespace}:${identifier}`;

  const entry = buckets.get(key) ?? { timestamps: [] };
  entry.timestamps = entry.timestamps.filter((ts) => now - ts < windowMs);

  if (entry.timestamps.length >= maxPerMinute) {
    const oldest = entry.timestamps[0] ?? now;
    const resetInSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - oldest)) / 1000)
    );
    buckets.set(key, entry);
    return { allowed: false, remaining: 0, resetInSeconds };
  }

  entry.timestamps.push(now);
  buckets.set(key, entry);

  // Periodic cleanup to avoid unbounded memory growth
  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (v.timestamps.every((ts) => now - ts >= windowMs)) {
        buckets.delete(k);
      }
    }
  }

  return {
    allowed: true,
    remaining: Math.max(0, maxPerMinute - entry.timestamps.length),
    resetInSeconds: 60,
  };
}
