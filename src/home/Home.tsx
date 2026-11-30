import animSrc from '../assets/animated.mp4'
import animPoster from '../assets/animated-poster.jpg'
import nomadsImg from '../assets/hero-grass.jpg'
import formaImg from '../assets/paint/forma.jpg'
import islandImg from '../assets/paint/island.jpg'
import mtnImg from '../assets/paint/mtn.jpg'
import nsImg from '../assets/paint/ns.jpg'
import gtvCover from '../assets/gtv/cover.jpg'
import { HomeFooter, HomeNav } from './chrome'

const INSTAGRAM = 'https://instagram.com/velveteengallery'
const PIECE = '/nomadsinorbit'
const GTV = '/grandtarotvelvet'

type Work = { src: string; title: string; alt: string; href?: string; pos?: string }

// Selected works. Swap, reorder or add entries here. Entries with an href are clickable.
const WORKS: Work[] = [
  { src: gtvCover, title: 'Grand Tarot Velvet', alt: 'Six Miami-themed tarot cards in pink, yellow, teal, green, purple and red', href: GTV },
  { src: nomadsImg, title: 'Nomads in Orbit', alt: 'Nomads in Orbit, acrylic painting of a yurt held up by drones, on an easel in the grass in Astana', href: PIECE, pos: 'center 72%' },
  { src: formaImg, title: 'Forma Bristol Pop up', alt: 'Acrylic painting of a bridge, a red phone box and a pink unicorn on a yellow ground' },
  { src: islandImg, title: 'Island DAO v4, Koh Samui, Thailand', alt: 'Acrylic painting of a monitor lizard drinking from a purple coconut on a beach at sunset' },
  { src: mtnImg, title: 'MTN DAO v9 Salt Lake City', alt: 'Acrylic painting of a goat climbing coloured blocks under a green and purple night sky', pos: 'center 40%' },
  { src: nsImg, title: 'Network School Malaysia', alt: 'Acrylic painting of a pink turtle carrying a green city, floating over a bay' },
]

const TIMELINE: { year: string; title: string; where?: string; href?: string }[] = [
  { year: 'Dec 2026', title: 'Grand Tarot Velvet,', where: 'BitBasel Gallery, Miami', href: GTV },
  { year: 'Sept 2026', title: 'Nomads in Orbit,', where: 'Alem.AI, Astana, Kazakhstan', href: PIECE },
  { year: 'Aug 2026', title: 'El Tigre Space Dragon,', where: 'NFT NYC, Times Square Billboard' },
  { year: 'Mar 2026', title: 'The Art Side of the Moon,', where: 'BLVKBOOK Gallery, Los Angeles' },
]

export default function Home() {
  return (
    <>
      <HomeNav />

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

      <HomeFooter />
    </>
  )
}
