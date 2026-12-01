import assert from 'node:assert/strict'
import { createCheckout, listPieces, PIECES, SET_PRICE_CENTS, type GtvDeps } from '../api/_lib/gtv.js'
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

const list = async (d: GtvDeps) => ((await listPieces(d)) as any).body
const st = async (d: GtvDeps, id: string) => (await list(d)).pieces.find((p: any) => p.id === id).status

async function main() {
  const t = 1_000_000
  const BASE = 'https://www.velveteengallery.art'
  const fresh = () => {
    const stripe = fakeStripe()
    return { stripe, d: { kv: memKv(), stripe, now: () => t } as GtvDeps }
  }

  // prices and listing
  {
    const { d } = fresh()
    const b = await list(d)
    assert.equal(b.pieces.length, 6)
    assert.ok(b.pieces.every((p: any) => p.status === 'available' && p.priceUsd === 10000))
    assert.deepEqual(b.set, { id: 'set', status: 'available', priceUsd: 50000 })
  }

  // unknown ids and bad bodies are refused
  {
    const { d } = fresh()
    assert.equal((await createCheckout(d, { id: 'nope' }, BASE)).status, 404)
    assert.equal((await createCheckout(d, null, BASE)).status, 404)
    assert.equal((await createCheckout(d, {}, BASE)).status, 404)
  }

  // single piece: server price only, hold, expiry, sale
  {
    const { stripe, d } = fresh()
    let r: any = await createCheckout(d, { id: 'fool', priceCents: 1 }, BASE)
    assert.equal(r.status, 200)
    const s1 = stripe.sessions.get('cs_1')
    assert.equal(s1.params.line_items[0].price_data.unit_amount, 1_000_000)
    assert.equal(s1.params.metadata.piece, 'fool')
    assert.equal(s1.params.success_url, `${BASE}/grandtarotvelvet/fool?paid=1`)
    assert.equal(s1.params.expires_at, Math.floor((t + 31 * 60 * 1000) / 1000))
    assert.ok(s1.params.shipping_address_collection.allowed_countries.length > 20)

    r = await createCheckout(d, { id: 'fool' }, BASE)
    assert.equal(r.status, 409); assert.equal(r.body.error, 'held')
    assert.equal(await st(d, 'fool'), 'held')
    assert.equal((await createCheckout(d, { id: 'magician' }, BASE)).status, 200)

    s1.status = 'expired'
    assert.equal(await st(d, 'fool'), 'available')
    assert.equal((await createCheckout(d, { id: 'fool' }, BASE)).status, 200)

    const s3 = stripe.sessions.get('cs_3')
    s3.status = 'complete'; s3.payment_status = 'paid'
    assert.equal(await st(d, 'fool'), 'sold')
    r = await createCheckout(d, { id: 'fool' }, BASE)
    assert.equal(r.status, 409); assert.equal(r.body.error, 'sold')
    // the set can no longer be bought once any card has sold
    assert.equal((await list(d)).set.status, 'sold')
    r = await createCheckout(d, { id: 'set' }, BASE)
    assert.equal(r.status, 409); assert.equal(r.body.error, 'sold')
  }

  // a crashed "pending" hold frees itself
  {
    const { d } = fresh()
    await d.kv.set('g:hold:moon', 'pending:' + (t - 3 * 60 * 1000))
    assert.equal(await st(d, 'moon'), 'available')
  }

  // the full set
  {
    const { stripe, d } = fresh()
    const r: any = await createCheckout(d, { id: 'set' }, BASE)
    assert.equal(r.status, 200)
    const s = stripe.sessions.get('cs_1')
    assert.equal(s.params.line_items[0].price_data.unit_amount, SET_PRICE_CENTS)
    assert.equal(s.params.line_items[0].price_data.unit_amount, 5_000_000)
    assert.equal(s.params.success_url, `${BASE}/grandtarotvelvet?paid=set`)
    // all six are held, and so is the set
    const b = await list(d)
    assert.ok(b.pieces.every((p: any) => p.status === 'held'))
    assert.equal(b.set.status, 'held')
    assert.equal((await createCheckout(d, { id: 'sun' }, BASE)).status, 409)
    assert.equal((await createCheckout(d, { id: 'set' }, BASE)).status, 409)
    // abandoned: everything frees up
    s.status = 'expired'
    const b2 = await list(d)
    assert.ok(b2.pieces.every((p: any) => p.status === 'available'))
    assert.equal(b2.set.status, 'available')
    // buy the set: all six sell
    assert.equal(((await createCheckout(d, { id: 'set' }, BASE)) as any).status, 200)
    const s2 = stripe.sessions.get('cs_2')
    s2.status = 'complete'; s2.payment_status = 'paid'
    const b3 = await list(d)
    assert.ok(b3.pieces.every((p: any) => p.status === 'sold'))
    assert.equal(b3.set.status, 'sold')
  }

  // the set is blocked while one card is mid-checkout, and nothing is left half-held
  {
    const { d } = fresh()
    assert.equal((await createCheckout(d, { id: 'tower' }, BASE)).status, 200)
    const r: any = await createCheckout(d, { id: 'set' }, BASE)
    assert.equal(r.status, 409); assert.equal(r.body.error, 'held')
    for (const p of PIECES) if (p.id !== 'tower') assert.equal(await d.kv.get(`g:hold:${p.id}`), null)
  }

  // a lost race on one card rolls the set's other holds back
  {
    const { d } = fresh()
    const real = d.kv.setnx.bind(d.kv)
    d.kv.setnx = async (k, v) => (k === 'g:hold:devil' ? false : real(k, v))
    const r: any = await createCheckout(d, { id: 'set' }, BASE)
    assert.equal(r.status, 409)
    for (const p of PIECES) assert.equal(await d.kv.get(`g:hold:${p.id}`), null)
  }

  // Stripe failure releases the holds
  {
    const bad: GtvDeps = {
      kv: memKv(),
      stripe: { checkout: { sessions: { create: async () => { throw new Error('boom') }, retrieve: async () => ({}) } } } as any,
      now: () => t,
    }
    await assert.rejects(createCheckout(bad, { id: 'fool' }, BASE))
    await assert.rejects(createCheckout(bad, { id: 'set' }, BASE))
    for (const p of PIECES) assert.equal(await bad.kv.get(`g:hold:${p.id}`), null)
  }

  console.log('gtv: all checks passed')
}
main().catch((e) => { console.error(e); process.exit(1) })
