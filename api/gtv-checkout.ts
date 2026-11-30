import type { VercelRequest, VercelResponse } from '@vercel/node'
import { createCheckout } from './_lib/gtv.js'
import { fail, gtvDeps, originOf, send } from './_lib/runtime.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return void res.status(405).json({ error: 'method' })
  try {
    send(res, await createCheckout(gtvDeps(), req.body, originOf(req)))
  } catch (e) {
    fail(req, res, e)
  }
}
