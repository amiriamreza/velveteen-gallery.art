import groupImg from '../assets/gtv/group.jpg'
import foolImg from '../assets/gtv/fool.jpg'
import magicianImg from '../assets/gtv/magician.jpg'
import devilImg from '../assets/gtv/devil.jpg'
import towerImg from '../assets/gtv/tower.jpg'
import moonImg from '../assets/gtv/moon.jpg'
import sunImg from '../assets/gtv/sun.jpg'
import { HomeFooter, HomeNav } from '../home/chrome'

// Cards in tarot order. Swap, reorder or add entries here.
const CARDS: { src: string; title: string; alt: string }[] = [
  { src: foolImg, title: 'The Fool', alt: 'The Fool: a supercar at a pink Miami sunset with flamingos and palm trees' },
  { src: magicianImg, title: 'The Magician', alt: 'The Magician: a woman in a bunny costume leaning on a classic convertible, with a rabbit in a top hat and the Miami skyline' },
  { src: devilImg, title: 'The Devil', alt: 'The Devil: a vintage car outside a modernist house, with two chained alligators' },
  { src: towerImg, title: 'The Tower', alt: 'The Tower: a supercar with open doors in front of a skyscraper, with a leopard and palm trees' },
  { src: moonImg, title: 'The Moon', alt: 'The Moon: a supercar with open doors on a teal bay with leaping dolphins and a glittering moon' },
  { src: sunImg, title: 'The Sun', alt: 'The Sun: a Formula 1 car on an Art Deco street with a peacock and a gold sun' },
]

export default function Gtv() {
  return (
    <>
      <HomeNav />
      <main className="g-page">
        <section className="g-head">
          <h1>Grand Tarot Velvet</h1>
          <div className="g-meta">
            <p>
              Six Miami-themed tarot cards in acrylic, glitter and laser-cut velvet on panel.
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
            <figure key={c.title} className="g-card">
              <img src={c.src} alt={c.alt} loading="lazy" />
              <figcaption>{c.title}</figcaption>
            </figure>
          ))}
        </section>

        <p className="g-back"><a href="/#works">← Back to art</a></p>
      </main>
      <HomeFooter />
    </>
  )
}
