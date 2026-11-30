import type { VercelRequest, VercelResponse } from '@vercel/node'
import { listPieces } from './_lib/gtv.js'
import { fail, gtvDeps, send } from './_lib/runtime.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    send(res, await listPieces(gtvDeps()))
  } catch (e) {
    fail(req, res, e)
  }
}
