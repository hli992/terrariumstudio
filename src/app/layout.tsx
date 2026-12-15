import { ClerkProvider } from '@clerk/nextjs';
import type { Metadata } from 'next'
import { Instrument_Sans, Newsreader } from 'next/font/google'
import './globals.css'

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  variable: '--font-instrument-sans',
  display: 'swap',
})

const newsreader = Newsreader({
  subsets: ['latin'],
  variable: '--font-newsreader',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Terrarium Studio — 3D Miniature Ecosystem Sandbox',
  description:
    'Design and sculpt tranquil miniature glass ecosystems in an interactive 3D studio.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${newsreader.variable}`}
    >
      <body className="min-h-screen bg-[#141614] text-[#eceee9] antialiased selection:bg-[#6b8e6e]/30 selection:text-[#eceee9]">
        <ClerkProvider>
          {children}
        </ClerkProvider>
      </body>
    </html>
  )
}
