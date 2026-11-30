import Stripe from 'stripe'
import type { VercelRequest, VercelResponse } from '@vercel/node'
import type { Deps, Reply } from './handlers.js'
import { safeEqual } from './auth.js'
import type { GtvDeps } from './gtv.js'
import { redisKv } from './kv.js'
import { redisStore } from './store.js'

export function deps(): Deps {
  const env = process.env
  if (!env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set')
  return {
    env,
    store: redisStore(env),
    stripe: new Stripe(env.STRIPE_SECRET_KEY),
    now: () => Date.now(),
  }
}

export function send(res: VercelResponse, r: Reply) {
  res.setHeader('Cache-Control', 'no-store')
  if (r.html) {
    res.setHeader('X-Robots-Tag', 'noindex')
    return void res.status(r.status).setHeader('Content-Type', 'text/html; charset=utf-8').send(r.html)
  }
  res.status(r.status).json(r.body)
}

/**
 * Generic error for visitors. The owner can add ?debug=ADMIN_TOKEN to the URL
 * to see the real cause (also always written to the function logs).
 */
export function fail(req: VercelRequest, res: VercelResponse, e: unknown) {
  console.error(e)
  const body: Record<string, unknown> = { error: 'server', message: 'Something went wrong.' }
  const key = typeof req.query?.debug === 'string' ? req.query.debug : ''
  const admin = process.env.ADMIN_TOKEN
  if (admin && key && safeEqual(key, admin)) {
    body.detail = e instanceof Error ? `${e.name}: ${e.message}` : String(e)
  }
  res.setHeader('Cache-Control', 'no-store')
  res.status(500).json(body)
}

export function gtvDeps(): GtvDeps {
  const env = process.env
  if (!env.STRIPE_SECRET_KEY) throw new Error('STRIPE_SECRET_KEY is not set')
  return { kv: redisKv(env), stripe: new Stripe(env.STRIPE_SECRET_KEY), now: () => Date.now() }
}

/** Site origin for Stripe return links. Only our own hosts are trusted. */
export function originOf(req: VercelRequest): string {
  const raw = req.headers['x-forwarded-host'] || req.headers.host
  const host = String(Array.isArray(raw) ? raw[0] : raw || '').toLowerCase()
  const ok = /^(www\.)?velveteengallery\.art$/.test(host) || /^velveteen-gallery[a-z0-9-]*\.vercel\.app$/.test(host)
  return ok ? `https://${host}` : 'https://www.velveteengallery.art'
}
