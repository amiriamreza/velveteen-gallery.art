import type Stripe from 'stripe'
import type { Reply } from './handlers.js'
import type { Kv } from './kv.js'

/**
 * Grand Tarot Velvet shop. Each card is a unique original, so it can be sold once.
 *
 * priceCents: null means "price on request": the page shows an Instagram inquiry button
 * and checkout is refused until a price is set here.
 */
export interface Piece {
  id: string
  title: string
  priceCents: number | null
}

export const PIECES: Piece[] = [
  { id: 'fool', title: 'The Fool', priceCents: null },
  { id: 'magician', title: 'The Magician', priceCents: null },
  { id: 'devil', title: 'The Devil', priceCents: null },
  { id: 'tower', title: 'The Tower', priceCents: null },
  { id: 'moon', title: 'The Moon', priceCents: null },
  { id: 'sun', title: 'The Sun', priceCents: null },
]

/** Flat shipping added at checkout, in cents. null = no shipping line is added. */
export const SHIPPING_CENTS: number | null = null
export const SHIPPING_COUNTRIES: Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[] = ['US']

const HOLD_MS = 31 * 60 * 1000
const PENDING_STALE_MS = 2 * 60 * 1000

export interface GtvDeps {
  kv: Kv
  stripe: Pick<Stripe, 'checkout'>
  now: () => number
}

export type PieceStatus = 'available' | 'held' | 'sold' | 'inquire'

const holdKey = (id: string) => `g:hold:${id}`
const soldKey = (id: string) => `g:sold:${id}`

const err = (status: number, code: string, message: string): Reply => ({ status, body: { error: code, message } })

/**
 * Works out the live status of a piece. A hold is a Stripe Checkout Session that is still open.
 * It is settled lazily by asking Stripe, so no webhook is needed.
 */
export async function statusOf(d: GtvDeps, p: Piece): Promise<PieceStatus> {
  if (p.priceCents == null) return 'inquire'
  if (await d.kv.get(soldKey(p.id))) return 'sold'
  const hold = await d.kv.get(holdKey(p.id))
  if (!hold) return 'available'

  if (hold.startsWith('pending:')) {
    const at = Number(hold.slice(8)) || 0
    if (d.now() - at > PENDING_STALE_MS) {
      await d.kv.del(holdKey(p.id))
      return 'available'
    }
    return 'held'
  }

  const s = await d.stripe.checkout.sessions.retrieve(hold)
  if (s.payment_status === 'paid') {
    await d.kv.set(soldKey(p.id), hold)
    await d.kv.del(holdKey(p.id))
    return 'sold'
  }
  if (s.status === 'expired') {
    await d.kv.del(holdKey(p.id))
    return 'available'
  }
  return 'held'
}

export async function listPieces(d: GtvDeps): Promise<Reply> {
  const pieces = []
  for (const p of PIECES) {
    pieces.push({
      id: p.id,
      status: await statusOf(d, p),
      priceUsd: p.priceCents == null ? null : p.priceCents / 100,
      shippingUsd: SHIPPING_CENTS == null ? null : SHIPPING_CENTS / 100,
    })
  }
  return { status: 200, body: { pieces } }
}

export async function createCheckout(d: GtvDeps, body: unknown, origin: string): Promise<Reply> {
  const id = typeof (body as { id?: unknown } | null)?.id === 'string' ? (body as { id: string }).id : ''
  const p = PIECES.find((x) => x.id === id)
  if (!p) return err(404, 'not_found', 'Piece not found.')
  if (p.priceCents == null) return err(409, 'inquire', 'This piece is available by inquiry.')

  const st = await statusOf(d, p)
  if (st === 'sold') return err(409, 'sold', 'This piece has sold.')
  if (st === 'held') return err(409, 'held', 'Someone is checking out with this piece right now. Please try again in a few minutes.')

  if (!(await d.kv.setnx(holdKey(p.id), `pending:${d.now()}`))) {
    return err(409, 'held', 'Someone is checking out with this piece right now. Please try again in a few minutes.')
  }

  try {
    const params: Stripe.Checkout.SessionCreateParams = {
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: p.priceCents,
            product_data: {
              name: `Grand Tarot Velvet: ${p.title}`,
              description: 'Original artwork by Velveteen, 2026. Acrylic, glitter and laser-cut velvet on panel, 10.5 × 17.75 in.',
              images: [`${origin}/gtv/${p.id}.jpg`],
            },
          },
        },
      ],
      shipping_address_collection: { allowed_countries: SHIPPING_COUNTRIES },
      metadata: { piece: p.id },
      payment_intent_data: { metadata: { piece: p.id }, description: `Grand Tarot Velvet: ${p.title}` },
      expires_at: Math.floor((d.now() + HOLD_MS) / 1000),
      success_url: `${origin}/grandtarotvelvet/${p.id}?paid=1`,
      cancel_url: `${origin}/grandtarotvelvet/${p.id}`,
    }
    if (SHIPPING_CENTS != null) {
      params.shipping_options = [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: SHIPPING_CENTS, currency: 'usd' },
            display_name: 'Shipping from the US',
          },
        },
      ]
    }
    const session = await d.stripe.checkout.sessions.create(params)
    if (!session.url) throw new Error('Stripe returned no checkout URL')
    await d.kv.set(holdKey(p.id), session.id)
    return { status: 200, body: { url: session.url } }
  } catch (e) {
    await d.kv.del(holdKey(p.id))
    throw e
  }
}
