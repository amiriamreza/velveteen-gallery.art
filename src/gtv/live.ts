import { useEffect, useState } from 'react'

export type Status = 'available' | 'held' | 'sold' | 'inquire'
export interface Live { id: string; status: Status; priceUsd: number | null }

export const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })

/** Live availability from the server. If the shop backend is unreachable, `failed` is true and pages fall back to inquiries. */
export function useLive() {
  const [live, setLive] = useState<Live[] | null>(null)
  const [set, setSet] = useState<Live | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let off = false
    fetch('/api/gtv')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => {
        if (off) return
        setLive(j.pieces)
        setSet(j.set)
      })
      .catch(() => !off && setFailed(true))
    return () => { off = true }
  }, [])
  return { live, set, failed }
}

const FALLBACK = 'Something went wrong. Please try again, or message me on Instagram.'

/** Starts Stripe Checkout for a piece id (or 'set'). Navigates away on success, otherwise returns a message. */
export async function startCheckout(id: string): Promise<string> {
  try {
    const r = await fetch('/api/gtv-checkout', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id }),
    })
    const j = await r.json().catch(() => ({}))
    if (r.ok && j.url) {
      location.href = j.url
      return ''
    }
    return j.message || FALLBACK
  } catch {
    return FALLBACK
  }
}
