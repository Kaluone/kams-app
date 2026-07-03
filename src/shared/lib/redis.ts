import { Redis } from '@upstash/redis'

const url = import.meta.env.VITE_UPSTASH_REDIS_URL
const token = import.meta.env.VITE_UPSTASH_REDIS_TOKEN

// Treat unset OR placeholder values as "not configured" so we don't spam the
// console with failed fetches until real Upstash credentials are provided.
const isConfigured =
  !!url &&
  !!token &&
  url.startsWith('https://') &&
  !url.includes('your-region') &&
  !token.startsWith('your-')

export const redis = isConfigured ? new Redis({ url, token }) : null

if (!redis) {
  console.warn(
    '[KAMS] Upstash Redis env vars hazijawekwa. Caching imezimwa hadi VITE_UPSTASH_REDIS_URL na VITE_UPSTASH_REDIS_TOKEN ziwekwe.'
  )
}
