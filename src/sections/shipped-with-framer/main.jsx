'use client'

import ShippedWithFramer from './App.jsx'
import '@fontsource/instrument-serif/latin-400.css'
import './style.css'

// Next.js owns the document root. The section is mounted within the existing page.
export default function CraftShowcase({ navigate }) {
  return (
    <div className="shipped-with-framer-root">
      <ShippedWithFramer navigate={navigate} />
    </div>
  )
}
