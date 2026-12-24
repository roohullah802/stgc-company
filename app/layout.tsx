import type { Metadata, Viewport } from 'next'
import { Inter, Oswald } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import './globals.css'
import { ContentProvider } from '@/components/content-provider'
import { getContent } from '@/lib/content'

// always show the latest dashboard changes
export const dynamic = 'force-dynamic'

const inter = Inter({ 
  subsets: ["latin"],
  variable: '--font-inter'
});

const oswald = Oswald({ 
  subsets: ["latin"],
  variable: '--font-oswald'
});

export const metadata: Metadata = {
  title: 'STGC - Transport & General Contracting Company | Abu Dhabi, UAE',
  description: 'STGC delivers safe, efficient, and professional services in logistics, demolition, heavy transport, and industrial operations across the UAE.',
  keywords: ['transport', 'contracting', 'logistics', 'demolition', 'Abu Dhabi', 'UAE', 'construction', 'heavy transport', 'oil and gas'],
  icons: { icon: '/icon.svg' },
}

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="scroll-smooth bg-background">
      <body className={`${inter.variable} ${oswald.variable} font-sans antialiased`}>
        <ContentProvider content={await getContent()}>{children}</ContentProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
