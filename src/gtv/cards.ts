import foolImg from '../assets/gtv/fool.jpg'
import magicianImg from '../assets/gtv/magician.jpg'
import devilImg from '../assets/gtv/devil.jpg'
import towerImg from '../assets/gtv/tower.jpg'
import moonImg from '../assets/gtv/moon.jpg'
import sunImg from '../assets/gtv/sun.jpg'

export interface Card {
  id: string
  src: string
  title: string
  /** One line under the title. */
  subtitle: string
  alt: string
}

/** Physical size of each panel, e.g. '12 × 12 in'. Leave null until confirmed; the page hides it. */
export const SIZE: string | null = null
export const MEDIUM = 'Acrylic, glitter and laser-cut velvet on panel'

// Cards in tarot order. Prices live in api/_lib/gtv.ts.
export const CARDS: Card[] = [
  { id: 'fool', src: foolImg, title: 'The Fool', subtitle: 'A supercar at a pink Miami sunset with flamingos and palm trees',
    alt: 'The Fool: a supercar at a pink Miami sunset with flamingos and palm trees' },
  { id: 'magician', src: magicianImg, title: 'The Magician', subtitle: 'A bunny-costumed driver, a classic convertible and a rabbit in a top hat',
    alt: 'The Magician: a woman in a bunny costume leaning on a classic convertible, with a rabbit in a top hat and the Miami skyline' },
  { id: 'devil', src: devilImg, title: 'The Devil', subtitle: 'A vintage car outside a modernist house, with two chained alligators',
    alt: 'The Devil: a vintage car outside a modernist house, with two chained alligators' },
  { id: 'tower', src: towerImg, title: 'The Tower', subtitle: 'A supercar with open doors before a skyscraper, a leopard and palm trees',
    alt: 'The Tower: a supercar with open doors in front of a skyscraper, with a leopard and palm trees' },
  { id: 'moon', src: moonImg, title: 'The Moon', subtitle: 'A supercar on a teal bay with leaping dolphins and a glittering moon',
    alt: 'The Moon: a supercar with open doors on a teal bay with leaping dolphins and a glittering moon' },
  { id: 'sun', src: sunImg, title: 'The Sun', subtitle: 'A Formula 1 car on an Art Deco street with a peacock and a gold sun',
    alt: 'The Sun: a Formula 1 car on an Art Deco street with a peacock and a gold sun' },
]
