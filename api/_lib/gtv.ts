import type Stripe from 'stripe'
import { PIECES, SET_ID, SET_PRICE_CENTS, type Piece } from './catalog.js'
import type { Reply } from './handlers.js'
import type { Kv } from './kv.js'

export { PIECES, SET_ID, SET_PRICE_CENTS }
export type { Piece }

/** Where checkout will ship to. Shipping cost is quoted separately and paid by the buyer. */
export const SHIPPING_COUNTRIES = [
  'US', 'CA', 'MX', 'GB', 'IE', 'FR', 'DE', 'ES', 'IT', 'NL', 'BE', 'LU', 'AT', 'CH', 'SE', 'NO', 'DK', 'FI', 'IS',
  'PT', 'PL', 'CZ', 'GR', 'HU', 'RO', 'BG', 'HR', 'SI', 'SK', 'EE', 'LV', 'LT', 'MT', 'CY', 'AU', 'NZ', 'JP', 'KR',
  'SG', 'HK', 'TW', 'TH', 'MY', 'ID', 'PH', 'VN', 'IN', 'AE', 'SA', 'QA', 'BH', 'KW', 'IL', 'TR', 'KZ', 'ZA',
  'BR', 'AR', 'CL', 'CO', 'PE',
] as Stripe.Checkout.SessionCreateParams.ShippingAddressCollection.AllowedCountry[]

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
const HELD_MSG = 'Someone is checking out with this right now. Please try again in a few minutes.'

/**
 * Works out the live status of a piece. A hold is a Stripe Checkout Session that is still open.
 * It is settled lazily by asking Stripe, so no webhook is needed. A session for the whole set
 * is stored as the hold on all six pieces, so settling it settles every piece it covers.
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
    for (const x of PIECES) {
      if ((await d.kv.get(holdKey(x.id))) === hold) {
        await d.kv.set(soldKey(x.id), hold)
        await d.kv.del(holdKey(x.id))
      }
    }
    return 'sold'
  }
  if (s.status === 'expired') {
    for (const x of PIECES) {
      if ((await d.kv.get(holdKey(x.id))) === hold) await d.kv.del(holdKey(x.id))
    }
    return 'available'
  }
  return 'held'
}

/** The set is available only while all six cards are. */
export async function setStatus(d: GtvDeps): Promise<PieceStatus> {
  const all: PieceStatus[] = []
  for (const p of PIECES) all.push(await statusOf(d, p))
  if (all.includes('sold')) return 'sold'
  if (all.includes('held')) return 'held'
  if (all.includes('inquire')) return 'inquire'
  return 'available'
}

export async function listPieces(d: GtvDeps): Promise<Reply> {
  const pieces = []
  for (const p of PIECES) {
    pieces.push({ id: p.id, status: await statusOf(d, p), priceUsd: p.priceCents == null ? null : p.priceCents / 100 })
  }
  const status = pieces.some((p) => p.status === 'sold')
    ? 'sold'
    : pieces.some((p) => p.status === 'held')
      ? 'held'
      : pieces.some((p) => p.status === 'inquire')
        ? 'inquire'
        : 'available'
  return { status: 200, body: { pieces, set: { id: SET_ID, status, priceUsd: SET_PRICE_CENTS / 100 } } }
}

export async function createCheckout(d: GtvDeps, body: unknown, origin: string): Promise<Reply> {
  const id = typeof (body as { id?: unknown } | null)?.id === 'string' ? (body as { id: string }).id : ''
  const isSet = id === SET_ID
  const p = PIECES.find((x) => x.id === id)
  if (!p && !isSet) return err(404, 'not_found', 'Piece not found.')
  if (p && p.priceCents == null) return err(409, 'inquire', 'This piece is available by inquiry.')

  const st = isSet ? await setStatus(d) : await statusOf(d, p!)
  if (st === 'sold') {
    return err(409, 'sold', isSet ? 'The full set is no longer available because a card has sold.' : 'This piece has sold.')
  }
  if (st === 'held') return err(409, 'held', HELD_MSG)
  if (st === 'inquire') return err(409, 'inquire', 'This is available by inquiry.')

  const ids = isSet ? PIECES.map((x) => x.id) : [p!.id]
  const got: string[] = []
  for (const x of ids) {
    if (await d.kv.setnx(holdKey(x), `pending:${d.now()}`)) {
      got.push(x)
    } else {
      for (const g of got) await d.kv.del(holdKey(g))
      return err(409, 'held', HELD_MSG)
    }
  }

  try {
    const name = isSet ? 'Grand Tarot Velvet: the complete set of six' : `Grand Tarot Velvet: ${p!.title}`
    const params: Stripe.Checkout.SessionCreateParams = {
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: 'usd',
            unit_amount: isSet ? SET_PRICE_CENTS : p!.priceCents!,
            product_data: {
              name,
              description: isSet
                ? 'Six original artworks by Velveteen, 2026. Acrylic, glitter and laser-cut velvet on panel, 10.5 × 17.75 in each.'
                : 'Original artwork by Velveteen, 2026. Acrylic, glitter and laser-cut velvet on panel, 10.5 × 17.75 in.',
              images: [`${origin}/gtv/${isSet ? 'group' : p!.id}.jpg`],
            },
          },
        },
      ],
      shipping_address_collection: { allowed_countries: SHIPPING_COUNTRIES },
      phone_number_collection: { enabled: true },
      metadata: { piece: id },
      payment_intent_data: { metadata: { piece: id }, description: name },
      expires_at: Math.floor((d.now() + HOLD_MS) / 1000),
      success_url: isSet ? `${origin}/grandtarotvelvet?paid=set` : `${origin}/grandtarotvelvet/${id}?paid=1`,
      cancel_url: isSet ? `${origin}/grandtarotvelvet` : `${origin}/grandtarotvelvet/${id}`,
    }
    const session = await d.stripe.checkout.sessions.create(params)
    if (!session.url) throw new Error('Stripe returned no checkout URL')
    for (const x of ids) await d.kv.set(holdKey(x), session.id)
    return { status: 200, body: { url: session.url } }
  } catch (e) {
    for (const g of got) await d.kv.del(holdKey(g))
    throw e
  }
}
