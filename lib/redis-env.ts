/**
 * The Redis address and key. The database is stored under the KV_REST_API_* names on Cloudflare and under
 * UPSTASH_REDIS_REST_* elsewhere. Reading only one pair silently switched off the login lockout and rate limits.
 */
export function redisCredentials(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN
  return url && token ? { url, token } : null
}
