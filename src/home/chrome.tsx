const INSTAGRAM = 'https://instagram.com/velveteengallery'
const X_URL = 'https://x.com/velveteen0x'
const FARCASTER = 'https://farcaster.xyz/velveteen'

export function HomeNav() {
  return (
    <header className="h-nav">
      <a href="/" className="h-brand">Velveteen</a>
      <nav aria-label="Main">
        <a href="/#works">Art</a>
        <a href="/about">About</a>
        <a href="/nomadsinorbitauction" className="h-auction">Auction</a>
      </nav>
    </header>
  )
}

export function HomeFooter() {
  return (
    <footer className="h-foot">
      <span>© 2026 Velveteen Gallery</span>
      <a href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
      <a href={X_URL} target="_blank" rel="noreferrer">X</a>
      <a href={FARCASTER} target="_blank" rel="noreferrer">Farcaster</a>
      <a href="https://www.miriamreza.com" target="_blank" rel="noreferrer">miriamreza.com</a>
    </footer>
  )
}
