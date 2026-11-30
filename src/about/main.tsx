import React from 'react'
import ReactDOM from 'react-dom/client'
import '@fontsource/bagel-fat-one/400.css'
import '@fontsource/kalam/400.css'
import '@fontsource/kalam/700.css'
import About from './About'
import '../index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <About />
  </React.StrictMode>,
)
