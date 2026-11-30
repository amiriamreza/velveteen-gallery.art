import { CONTACT } from './spec'

export const INSTAGRAM = 'https://instagram.com/velveteengallery'
export const X_URL = 'https://x.com/velveteen0x'
export const FARCASTER = 'https://farcaster.xyz/velveteen'

export function Socials() {
  return (
    <div className="socials">
      <a className="btn" href={CONTACT} target="_blank" rel="noreferrer"><b>Inquiries</b> DM @velveteengallery on IG</a>
    </div>
  )
}

/** SVG filters used by the painted look (rough mat edges, ragged band tops). */
export function Filters() {
  return (
    <svg className="defs" aria-hidden="true" focusable="false">
      <defs>
        <filter id="rough" x="-3%" y="-3%" width="106%" height="106%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="3" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="7" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <filter id="edge" x="-2%" y="-35%" width="104%" height="170%">
          <feTurbulence type="fractalNoise" baseFrequency="0.011 0.07" numOctaves="3" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="46" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
    </svg>
  )
}

/** Header for the painted pages: Art, About, Auction. */
export function SiteNav() {
  return (
    <header className="nav">
      <a href="/" className="brand">Velveteen Gallery</a>
      <nav>
        <a href="/#works" className="keep">Art</a>
        <a href="/about" className="keep">About</a>
        <a href="/nomadsinorbitauction" className="keep nav-auction">Auction</a>
      </nav>
    </header>
  )
}

export function SiteFooter() {
  return (
    <footer>
      <span>© 2026 Velveteen Gallery</span>
      <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
      <a href={X_URL} target="_blank" rel="noreferrer">X</a>
      <a href={FARCASTER} target="_blank" rel="noreferrer">Farcaster</a>
      <a href="https://www.miriamreza.com" target="_blank" rel="noreferrer">miriamreza.com</a>
    </footer>
  )
}
