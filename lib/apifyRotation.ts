/**
 * Apify API Key Rotation and Credit Prediction Utility
 * Automatically failover and rotate between available keys based on remaining monthly credits.
 */

interface CacheEntry {
  key: string;
  remaining: number;
  timestamp: number;
}
const cache: Record<string, CacheEntry> = {};
const CACHE_TTL_MS = 5 * 60 * 1000;

function getConfiguredKeys(): string[] {
  const multi = process.env.APIFY_API_TOKENS || '';
  const single = process.env.APIFY_API_TOKEN || '';
  return [...multi.split(','), single]
    .map((k) => k.trim())
    .filter((k) => k.length > 0 && !k.startsWith('apify_api_xxxxx'));
}

export async function checkKeyCredits(token: string): Promise<{ valid: boolean; remainingCredits: number }> {
  if (!token) return { valid: false, remainingCredits: 0 };
  const cached = cache[token];
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return { valid: true, remainingCredits: cached.remaining };
  }
  try {
    const res = await fetch(`https://api.apify.com/v2/users/me?token=${token}`, { cache: 'no-store' });
    if (!res.ok) return { valid: false, remainingCredits: 0 };
    const data = await res.json();
    const stats = data?.data || {};
    if (stats?.effectivePlatformFeatures?.ACTORS?.isEnabled === false) {
      return { valid: false, remainingCredits: 0 };
    }
    const usage = stats?.currentBillingPeriod?.usageTotalUsd || 0;
    const limit = stats?.currentBillingPeriod?.creditsLimitUsd || stats?.monthlyFreeCredits || 5.0;
    const remaining = Math.max(0, limit - usage);
    cache[token] = { key: token, remaining, timestamp: Date.now() };
    return { valid: true, remainingCredits: remaining };
  } catch {
    return { valid: false, remainingCredits: 0 };
  }
}

export function markApifyKeyExhausted(token: string): void {
  cache[token] = { key: token, remaining: 0, timestamp: Date.now() };
}

export async function getBestApifyKey(): Promise<string | null> {
  const keys = getConfiguredKeys();
  for (const key of keys) {
    const { valid, remainingCredits } = await checkKeyCredits(key);
    if (valid && remainingCredits > 0.05) {
      return key;
    }
  }
  return null;
}
