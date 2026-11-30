import { Redis } from '@upstash/redis'

/** Tiny key-value surface used by the shop. */
export interface Kv {
  get(key: string): Promise<string | null>
  set(key: string, value: string): Promise<void>
  /** True only if the key did not exist. */
  setnx(key: string, value: string): Promise<boolean>
  del(key: string): Promise<void>
}

export function redisKv(env: Record<string, string | undefined>): Kv {
  const url = env.UPSTASH_REDIS_REST_URL || env.KV_REST_API_URL
  const token = env.UPSTASH_REDIS_REST_TOKEN || env.KV_REST_API_TOKEN
  if (!url || !token) throw new Error('Redis is not configured')
  const r = new Redis({ url, token, automaticDeserialization: false })
  return {
    async get(key) {
      const v = await r.get<string | null>(key)
      return v == null ? null : String(v)
    },
    async set(key, value) {
      await r.set(key, value)
    },
    async setnx(key, value) {
      return (await r.setnx(key, value)) === 1
    },
    async del(key) {
      await r.del(key)
    },
  }
}
