import groupImg from '../assets/gtv/group.jpg'
import { HomeFooter, HomeNav } from '../home/chrome'
import { CARDS } from './cards'
import { useLive } from './Piece'

const usd = (n: number) => '$' + n.toLocaleString('en-US')


export default function Gtv() {
  const { live } = useLive()
  return (
    <>
      <HomeNav />
      <main className="g-page">
        <section className="g-head">
          <h1>Grand Tarot Velvet</h1>
          <div className="g-meta">
            <p>
              Six Miami-themed tarot cards in acrylic, glitter and laser-cut velvet on panel, each a scaled-up tarot card at 10.5 × 17.75 in.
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
          {CARDS.map((c) => (
            <a key={c.id} href={`/grandtarotvelvet/${c.id}`} className="g-card">
              <img src={c.src} alt={c.alt} loading="lazy" />
              <span className="g-cap">
                <b>{c.title}</b>
                <em>{(() => { const l = live?.find((p) => p.id === c.id); return !l ? '' : l.status === 'sold' ? 'Sold' : l.priceUsd != null ? usd(l.priceUsd) : 'View' })()}</em>
              </span>
            </a>
          ))}
        </section>

        <p className="g-back"><a href="/#works">← Back to art</a></p>
      </main>
      <HomeFooter />
    </>
  )
}
