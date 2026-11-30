import animSrc from '../assets/animated.mp4'
import animPoster from '../assets/animated-poster.jpg'
import nomadsImg from '../assets/hero-grass.jpg'
import formaImg from '../assets/paint/forma.jpg'
import islandImg from '../assets/paint/island.jpg'
import mtnImg from '../assets/paint/mtn.jpg'
import nsImg from '../assets/paint/ns.jpg'
import parkImg from '../assets/paint/parkcity.jpg'

const INSTAGRAM = 'https://instagram.com/velveteengallery'
const X_URL = 'https://x.com/velveteen0x'
const FARCASTER = 'https://farcaster.xyz/velveteen'
const PIECE = '/nomadsinorbit'
const AUCTION = '/nomadsinorbitauction'

type Work = { src: string; title: string; alt: string; href?: string; pos?: string }

// Selected works. Swap, reorder or add entries here. Entries with an href are clickable.
const WORKS: Work[] = [
  { src: nomadsImg, title: 'Nomads in Orbit', alt: 'Nomads in Orbit, acrylic painting of a yurt held up by drones, on an easel in the grass in Astana', href: PIECE, pos: 'center 72%' },
  { src: formaImg, title: 'Forma Bristol Pop up', alt: 'Acrylic painting of a bridge, a red phone box and a pink unicorn on a yellow ground' },
  { src: islandImg, title: 'Island DAO v4, Koh Samui, Thailand', alt: 'Acrylic painting of a monitor lizard drinking from a purple coconut on a beach at sunset' },
  { src: mtnImg, title: 'MTN DAO v9 Salt Lake City', alt: 'Acrylic painting of a goat climbing coloured blocks under a green and purple night sky', pos: 'center 40%' },
  { src: nsImg, title: 'Network School Malaysia', alt: 'Acrylic painting of a pink turtle carrying a green city, floating over a bay' },
  { src: parkImg, title: 'The Last Sundance Park City', alt: 'Velveteen sitting on the road in Park City with a painting of a deer in front of mountains', pos: 'center 62%' },
]

const TIMELINE: { year: string; title: string; where?: string; href?: string }[] = [
  { year: 'Dec 2026', title: 'Grand Tarot Velvet,', where: 'BitBasel Gallery, Miami' },
  { year: 'Sept 2026', title: 'Nomads in Orbit,', where: 'Alem.AI, Astana, Kazakhstan', href: PIECE },
  { year: 'Aug 2026', title: 'El Tigre Space Dragon,', where: 'NFT NYC, Times Square Billboard' },
  { year: 'Mar 2026', title: 'The Art Side of the Moon,', where: 'BLVKBOOK Gallery, Los Angeles' },
]

export default function Home() {
  return (
    <>
      <header className="h-nav">
        <a href="/" className="h-brand">Velveteen</a>
        <nav aria-label="Main">
          <a href="#works">Art</a>
          <a href="/about">About</a>
          <a href={AUCTION} className="h-auction">Auction</a>
        </nav>
      </header>

      <main>
        <section className="h-hero" aria-label="Nomads in Orbit">
          <a href={PIECE} className="h-stage" aria-label="Open Nomads in Orbit">
            <video
              src={animSrc}
              poster={animPoster}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-label="Looping animation of Nomads in Orbit"
            />
          </a>
          <p className="h-cap">Nomads in Orbit, 2026</p>
        </section>

        <section className="h-intro">
          <div className="h-who">
            <h1>Hello I’m Velveteen&nbsp;:)</h1>
            <p>
              I specialize in digital art, acrylic paintings, and my favorite medium to work in is velvet. My art is vibrant in color often incorporating animals as main subjects or motifs. I aim to bring people joy through my art
            </p>
          </div>
          <ul className="h-list">
            {TIMELINE.map((t) => (
              <li key={t.title}>
                <span className="y">{t.year}</span>
                <span className="t">
                  {t.href ? <a href={t.href}>{t.title}</a> : t.title} <span className="m">{t.where}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section id="works" className="h-works">
          <div className="h-works-head">
            <h2>Selected works</h2>
            <a href={INSTAGRAM} target="_blank" rel="noreferrer">All on Instagram →</a>
          </div>
          <div className="h-grid">
            {WORKS.map((w) => {
              const inner = (
                <>
                  <img src={w.src} alt={w.alt} loading="lazy" style={w.pos ? { objectPosition: w.pos } : undefined} />
                  <span className="h-tile-cap">{w.title}</span>
                </>
              )
              return w.href ? (
                <a key={w.title} className="h-tile" href={w.href}>{inner}</a>
              ) : (
                <figure key={w.title} className="h-tile">{inner}</figure>
              )
            })}
          </div>
        </section>
      </main>

      <footer className="h-foot">
        <span>© 2026 Velveteen Gallery</span>
        <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
        <a href={X_URL} target="_blank" rel="noreferrer">X</a>
        <a href={FARCASTER} target="_blank" rel="noreferrer">Farcaster</a>
        <a href="https://www.miriamreza.com" target="_blank" rel="noreferrer">miriamreza.com</a>
      </footer>
    </>
  )
}
