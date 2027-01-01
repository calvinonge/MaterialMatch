import { ClerkProvider } from '@clerk/nextjs'
import { mode } from '@/lib/auth'
import '@fontsource-variable/dm-sans'
import '@fontsource/instrument-serif/latin-400-italic.css'
import './globals.css'
import './brand.css'
export const metadata = {
  title: 'MaterialMatch · Local materials',
  description: 'Find workshop materials by size, price and pickup area.',
}
export const dynamic = 'force-dynamic'
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{mode() === 'clerk' ? <ClerkProvider>{children}</ClerkProvider> : children}</body>
    </html>
  )
}
