import miriamImg from '../assets/miriam-1.jpg'
import { Filters, SiteFooter, SiteNav, Socials } from '../shared'

export default function About() {
  return (
    <>
      <Filters />
      <SiteNav />
      <main>
        <section id="about" className="band g-yellow about about-page">
          <div className="about-img">
            <div className="pic">
              <img src={miriamImg} alt="Velveteen with the painting in Astana" />
            </div>
          </div>
          <div className="about-text">
            <h1>Hi, I’m Velveteen :)</h1>
            <p>
              I’m a visual artist working in acrylics, digital illustration and velvet art. I studied industrial design at NC State and have worked as a graphic designer across many industries, including pharma, education and tech. I’m also the founder of <a href="https://chymira.com/" target="_blank" rel="noreferrer">Chymira</a>, a brand strategy and pitch deck studio for deep tech founders.
            </p>
            <p>
              The Web3 community has shaped my life and my art. In 2021, Des Femmes Magazine commissioned me to illustrate an NFT holiday collection, and it sold out within a week. In 2023 I was commissioned to live paint at a Bitcoin-themed pool party, which led to live painting in cities around the world. In March 2026, my first physical piece went up in a gallery: Art Side of the Moon at BLVKBOOK Gallery in LA during the Oscars, a collaboration with Pink Floyd.
            </p>
            <p>
              In May 2026 I left the US on a one-way ticket to Singapore, and I’ve lived as a digital nomad ever since. I’ve been to 10 countries so far, and I’ve live painted at the communities and pop-ups I’ve found along the way. My art is rooted in the place where it’s made.
            </p>
            <h3>Artist statement</h3>
            <p>
              I make vibrant, animal-centred compositions on canvas, combining acrylic paint with jewelry velvet for extra texture. My mission is simple: to bring people happiness and joy.
            </p>
            <p>
              Velvet has been part of my life since I was six, when a Lisa Frank velvet art kit became the best gift I’d ever received. In 2020 I developed my own style of doodling small shapes that together form a larger image. I used it to draw thirty animal compositions on velvet, bound as The Velveteen Bubble (2021). When I prepared my first gallery piece in March 2026, I added velvet to a canvas for the first time, and it elevated the work.
            </p>
            <p>
              Painting live shapes the work too. I paint in front of people, in the communities and streets where the piece will live, so each art piece carries a little of its surroundings and magic &lt;3
            </p>
            <Socials />
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  )
}
