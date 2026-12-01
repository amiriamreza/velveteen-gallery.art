/**
 * Grand Tarot Velvet price list. Pure data, no imports, so both the server (checkout)
 * and the pages (display) read the same numbers. The server always charges from here.
 */
export interface Piece {
  id: string
  title: string
  /** null = price on request (no checkout). */
  priceCents: number | null
}

const EACH = 10_000 * 100

export const PIECES: Piece[] = [
  { id: 'fool', title: 'The Fool', priceCents: EACH },
  { id: 'magician', title: 'The Magician', priceCents: EACH },
  { id: 'devil', title: 'The Devil', priceCents: EACH },
  { id: 'tower', title: 'The Tower', priceCents: EACH },
  { id: 'moon', title: 'The Moon', priceCents: EACH },
  { id: 'sun', title: 'The Sun', priceCents: EACH },
]

/** All six cards together. */
export const SET_ID = 'set'
export const SET_PRICE_CENTS = 50_000 * 100
