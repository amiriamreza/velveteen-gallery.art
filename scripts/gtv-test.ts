import assert from 'node:assert/strict'
import { createCheckout, listPieces, PIECES, type GtvDeps } from '../api/_lib/gtv.js'
import type { Kv } from '../api/_lib/kv.js'

function memKv(): Kv {
  const m = new Map<string, string>()
  return {
    async get(k) { return m.get(k) ?? null },
    async set(k, v) { m.set(k, v) },
    async setnx(k, v) { if (m.has(k)) return false; m.set(k, v); return true },
    async del(k) { m.delete(k) },
  }
}

function fakeStripe() {
  const sessions = new Map<string, any>()
  let n = 0
  return {
    sessions,
    checkout: {
      sessions: {
        async create(p: any) {
          const id = `cs_${++n}`
          const s = { id, url: `https://checkout.stripe.test/${id}`, status: 'open', payment_status: 'unpaid', params: p }
          sessions.set(id, s)
          return s
        },
        async retrieve(id: string) { return sessions.get(id) },
      },
    },
  } as any
}

async function main() {
  const priced = PIECES.map((p) => ({ ...p }))
  // Price the first two pieces for the test (the real list ships unpriced).
  const orig = PIECES.map((p) => p.priceCents)
  PIECES[0].priceCents = 120000
  PIECES[1].priceCents = 95000
  try {
    let t = 1_000_000
    const stripe = fakeStripe()
    const d: GtvDeps = { kv: memKv(), stripe, now: () => t }

    let r: any = await listPieces(d)
    assert.equal(r.body.pieces[0].status, 'available')
    assert.equal(r.body.pieces[0].priceUsd, 1200)
    assert.equal(r.body.pieces[2].status, 'inquire')

    // unpriced and unknown are refused
    assert.equal((await createCheckout(d, { id: 'devil' }, 'https://x')).status, 409)
    assert.equal((await createCheckout(d, { id: 'nope' }, 'https://x')).status, 404)
    assert.equal((await createCheckout(d, null, 'https://x')).status, 404)

    // first buyer gets a session, server price only
    r = await createCheckout(d, { id: 'fool', priceCents: 1 }, 'https://www.velveteengallery.art')
    assert.equal(r.status, 200)
    const s1 = stripe.sessions.get('cs_1')
    assert.equal(s1.params.line_items[0].price_data.unit_amount, 120000)
    assert.equal(s1.params.metadata.piece, 'fool')
    assert.equal(s1.params.success_url, 'https://www.velveteengallery.art/grandtarotvelvet/fool?paid=1')
    assert.equal(s1.params.expires_at, Math.floor((t + 31 * 60 * 1000) / 1000))

    // second buyer is blocked while held
    r = await createCheckout(d, { id: 'fool' }, 'https://x')
    assert.equal(r.status, 409); assert.equal(r.body.error, 'held')
    assert.equal(((await listPieces(d)) as any).body.pieces[0].status, 'held')
    // other pieces unaffected
    assert.equal((await createCheckout(d, { id: 'magician' }, 'https://x')).status, 200)

    // abandoned: Stripe expires it, piece frees up
    s1.status = 'expired'
    assert.equal(((await listPieces(d)) as any).body.pieces[0].status, 'available')
    r = await createCheckout(d, { id: 'fool' }, 'https://x')
    assert.equal(r.status, 200)

    // paid: piece is sold for good, cannot be bought again
    const s3 = stripe.sessions.get('cs_3')
    s3.status = 'complete'; s3.payment_status = 'paid'
    assert.equal(((await listPieces(d)) as any).body.pieces[0].status, 'sold')
    r = await createCheckout(d, { id: 'fool' }, 'https://x')
    assert.equal(r.status, 409); assert.equal(r.body.error, 'sold')

    // a crashed "pending" hold frees itself
    await d.kv.set('g:hold:magician', 'pending:' + (t - 3 * 60 * 1000))
    stripe.sessions.get('cs_2').status = 'expired'
    assert.equal(((await listPieces(d)) as any).body.pieces[1].status, 'available')

    // Stripe failure releases the hold
    const bad: GtvDeps = { kv: memKv(), stripe: { checkout: { sessions: { create: async () => { throw new Error('boom') }, retrieve: async () => ({}) } } } as any, now: () => t }
    await assert.rejects(createCheckout(bad, { id: 'fool' }, 'https://x'))
    assert.equal(await bad.kv.get('g:hold:fool'), null)

    console.log('gtv: all checks passed')
  } finally {
    PIECES.forEach((p, i) => (p.priceCents = orig[i]))
    void priced
  }
}
main().catch((e) => { console.error(e); process.exit(1) })
