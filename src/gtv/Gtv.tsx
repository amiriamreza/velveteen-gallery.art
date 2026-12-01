import { useState } from 'react'
import { PIECES, SET_PRICE_CENTS } from '../../api/_lib/catalog'
import groupImg from '../assets/gtv/group.jpg'
import { HomeFooter, HomeNav } from '../home/chrome'
import { CONTACT } from '../spec'
import { CARDS, SIZE } from './cards'
import { startCheckout, useLive, usd, type Status } from './live'

const EACH_TOTAL = PIECES.reduce((n, p) => n + (p.priceCents ?? 0), 0)

export default function Gtv() {
  const { live, set, failed } = useLive()
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const paid = new URLSearchParams(location.search).get('paid') === 'set'

  const setStatus: Status | 'loading' = paid ? 'sold' : failed ? 'inquire' : !set ? 'loading' : set.status
  const saving = (EACH_TOTAL - SET_PRICE_CENTS) / 100

  async function buySet() {
    setBusy(true)
    setMsg('')
    const m = await startCheckout('set')
    if (m) {
      setMsg(m)
      setBusy(false)
    }
  }

  return (
    <>
      <HomeNav />
      <main className="g-page">
        <section className="g-head">
          <h1>Grand Tarot Velvet</h1>
          <div className="g-meta">
            <p>
              Six Miami-themed tarot cards in acrylic, glitter and laser-cut velvet on panel, each a scaled-up tarot card{SIZE ? ` at ${SIZE}` : ''}.
            </p>
            <ul>
              <li><span className="y">Dec 2026</span> BitBasel Gallery, Miami</li>
            </ul>
          </div>
        </section>

        <figure className="g-hero">
          <img src={groupImg} alt="The six Grand Tarot Velvet cards laid out together: The Fool, The Sun, The Moon, The Tower, The Magician and The Devil" />
        </figure>

        <section className="g-grid" aria-label="The cards">
          {CARDS.map((c) => {
            const price = PIECES.find((p) => p.id === c.id)?.priceCents
            const l = live?.find((p) => p.id === c.id)
            return (
              <a key={c.id} href={`/grandtarotvelvet/${c.id}`} className="g-card">
                <img src={c.src} alt={c.alt} loading="lazy" />
                <span className="g-cap">
                  <b>{c.title}</b>
                  <em>{l?.status === 'sold' ? 'Sold' : price != null ? usd(price / 100) : 'View'}</em>
                </span>
              </a>
            )
          })}
        </section>

        <section id="set" className="g-set" aria-label="The complete set">
          <div>
            <p className="p-eyebrow">The complete set</p>
            <h2>All six cards, {usd(SET_PRICE_CENTS / 100)}</h2>
            <p className="g-set-sub">
              The Fool, The Magician, The Devil, The Tower, The Moon and The Sun together, six unique originals{SIZE ? ` at ${SIZE} each` : ''}.
              Save {usd(saving)} compared to buying them one by one. Ships worldwide from the US; shipping is quoted separately and paid by the buyer.
            </p>
          </div>
          <div className="g-set-buy">
            {paid && <p className="p-note">Thank you! Your payment went through. A receipt is on its way to your email, and I will message you about shipping.</p>}
            {setStatus === 'available' && (
              <button className="p-btn" onClick={buySet} disabled={busy}>{busy ? 'One moment…' : 'Buy the full set'}</button>
            )}
            {setStatus === 'inquire' && (
              <a className="p-btn" href={CONTACT} target="_blank" rel="noreferrer">Inquire on Instagram</a>
            )}
            {setStatus === 'held' && <p className="p-avail"><span className="p-dot wait" aria-hidden="true" />Checkout in progress</p>}
            {setStatus === 'sold' && !paid && (
              <p className="p-avail"><span className="p-dot off" aria-hidden="true" />No longer available as a set, since at least one card has sold</p>
            )}
            {msg && <p className="p-err" role="alert">{msg}</p>}
          </div>
        </section>

        <p className="g-back"><a href="/#works">← Back to art</a></p>
      </main>
      <HomeFooter />
    </>
  )
}
