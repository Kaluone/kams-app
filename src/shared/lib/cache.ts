import { redis } from '@/shared/lib/redis'

/** Fetches from cache, falling back to `fetcher` on miss or when Redis is unavailable. */
export async function getOrSetCache<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>
): Promise<T> {
  if (!redis) return fetcher()

  try {
    const cached = await redis.get<T>(key)
    if (cached !== null && cached !== undefined) return cached
  } catch (err) {
    console.error(`[cache] Kushindwa kusoma cache "${key}"`, err)
  }

  const fresh = await fetcher()

  try {
    await redis.set(key, fresh, { ex: ttlSeconds })
  } catch (err) {
    console.error(`[cache] Kushindwa kuandika cache "${key}"`, err)
  }

  return fresh
}

/** Deletes one or more cache keys, e.g. after INSERT/UPDATE/DELETE mutations. */
export async function invalidateCache(...keys: string[]): Promise<void> {
  if (!redis || keys.length === 0) return
  try {
    await redis.del(...keys)
  } catch (err) {
    console.error('[cache] Kushindwa kufuta cache', keys, err)
  }
}

export const cacheKeys = {
  dashboardStats: 'kams:dashboard:stats',
  profiles: 'kams:profiles:all',
  stationeryItems: 'kams:stationery:items',
  assetList: 'kams:assets:list',
  documentList: 'kams:documents:list',
}
