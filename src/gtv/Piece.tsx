import { useEffect, useState } from 'react'
import { HomeFooter, HomeNav } from '../home/chrome'
import { CONTACT } from '../spec'
import { CARDS, MEDIUM, SIZE } from './cards'

type Status = 'available' | 'held' | 'sold' | 'inquire'
interface Live { id: string; status: Status; priceUsd: number | null; shippingUsd: number | null }

const usd = (n: number) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2 })

function slugFromUrl(): string {
  const q = new URLSearchParams(location.search).get('p')
  if (q) return q
  const parts = location.pathname.split('/').filter(Boolean)
  return parts[parts.length - 1] === 'piece' ? '' : parts[parts.length - 1] || ''
}

export function useLive() {
  const [live, setLive] = useState<Live[] | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let off = false
    fetch('/api/gtv')
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((j) => !off && setLive(j.pieces))
      .catch(() => !off && setFailed(true))
    return () => { off = true }
  }, [])
  return { live, failed }
}

export default function Piece() {
  const card = CARDS.find((c) => c.id === slugFromUrl())
  const { live, failed } = useLive()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const paid = new URLSearchParams(location.search).get('paid') === '1'

  useEffect(() => {
    if (card) document.title = `${card.title} | Grand Tarot Velvet | Velveteen Gallery`
  }, [card])

  if (!card) {
    return (
      <>
        <HomeNav />
        <main className="g-page p-page">
          <p className="p-crumb"><a href="/grandtarotvelvet">Grand Tarot Velvet</a></p>
          <h1 className="p-title">Piece not found</h1>
          <p className="p-sub"><a href="/grandtarotvelvet">See all six cards →</a></p>
        </main>
        <HomeFooter />
      </>
    )
  }

  const me = live?.find((p) => p.id === card.id)
  const status: Status | 'loading' = paid ? 'sold' : failed ? 'inquire' : !me ? 'loading' : me.status
  const price = me?.priceUsd ?? null
  const ship = me?.shippingUsd ?? null
  const others = CARDS.filter((c) => c.id !== card.id)

  async function buy() {
    setBusy(true)
    setMsg('')
    try {
      const r = await fetch('/api/gtv-checkout', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id: card!.id }),
      })
      const j = await r.json().catch(() => ({}))
      if (r.ok && j.url) {
        location.href = j.url
        return
      }
      setMsg(j.message || 'Something went wrong. Please try again, or message me on Instagram.')
    } catch {
      setMsg('Something went wrong. Please try again, or message me on Instagram.')
    }
    setBusy(false)
  }

  const label = { available: 'Available', held: 'Checkout in progress', sold: 'Sold', inquire: 'Price on request', loading: ' ' }[status]
  const dot = status === 'available' ? 'on' : status === 'held' ? 'wait' : 'off'

  return (
    <>
      <HomeNav />
      <main className="g-page p-page">
        <p className="p-crumb">
          <a href="/#works">Art</a> <i>/</i> <a href="/grandtarotvelvet">Grand Tarot Velvet</a> <i>/</i> <span>{card.title}</span>
        </p>

        <div className="p-top">
          <div className="p-panel">
            <img src={card.src} alt={card.alt} />
          </div>

          <div className="p-info">
            <p className="p-eyebrow">Grand Tarot Velvet · 2026</p>
            <h1 className="p-title">{card.title}</h1>
            <p className="p-sub">{card.subtitle}</p>
            <p className="p-spec">{[SIZE, 'Acrylic, glitter, velvet', '2026'].filter(Boolean).join(' · ')}</p>

            {price != null && status !== 'sold' && <p className="p-price">{usd(price)}</p>}
            <p className="p-avail"><span className={`p-dot ${dot}`} aria-hidden="true" />{label}</p>

            {paid && <p className="p-note">Thank you! Your payment went through. A receipt is on its way to your email, and I will message you about shipping.</p>}

            <div className="p-actions">
              {status === 'available' && price != null && (
                <button className="p-btn" onClick={buy} disabled={busy}>{busy ? 'One moment…' : 'Buy now'}</button>
              )}
              {(status === 'inquire' || status === 'held' || status === 'sold') && (
                <a className="p-btn" href={CONTACT} target="_blank" rel="noreferrer">
                  {status === 'sold' ? 'Ask about similar work' : status === 'held' ? 'Message on Instagram' : 'Inquire on Instagram'}
                </a>
              )}
              {status === 'available' && (
                <a className="p-link" href={CONTACT} target="_blank" rel="noreferrer">Questions? Message on Instagram</a>
              )}
            </div>
            {msg && <p className="p-err" role="alert">{msg}</p>}
            {status === 'available' && (
              <p className="p-fine">
                Secure checkout by Stripe. {ship == null ? 'Shipping from the US is paid by the buyer and added at checkout.' : `Includes ${usd(ship)} shipping from the US.`}
              </p>
            )}
          </div>
        </div>

        <section className="p-details" aria-label="Details">
          <h2>Details</h2>
          <dl>
            <div><dt>Title</dt><dd>{card.title}</dd></div>
            <div><dt>Collection</dt><dd><a href="/grandtarotvelvet">Grand Tarot Velvet</a></dd></div>
            <div><dt>Artist</dt><dd>Velveteen</dd></div>
            <div><dt>Year</dt><dd>2026</dd></div>
            <div><dt>Medium</dt><dd>{MEDIUM}</dd></div>
            {SIZE && <div><dt>Size</dt><dd>{SIZE}</dd></div>}
            <div><dt>Edition</dt><dd>Unique original</dd></div>
            <div><dt>Shown</dt><dd>BitBasel Gallery, Miami, Dec 2026</dd></div>
            <div><dt>Shipping</dt><dd>From the US, paid by the buyer</dd></div>
          </dl>
        </section>

        <section className="p-more" aria-label="More from Grand Tarot Velvet">
          <h2>More from Grand Tarot Velvet</h2>
          <div className="p-grid">
            {others.map((c) => (
              <a key={c.id} href={`/grandtarotvelvet/${c.id}`} className="p-mini">
                <img src={c.src} alt={c.alt} loading="lazy" />
                <span>{c.title}</span>
              </a>
            ))}
          </div>
        </section>
      </main>
      <HomeFooter />
    </>
  )
}
