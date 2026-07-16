import type { Metadata, Viewport } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { ThemeProvider } from '@/components/builder/theme-provider'
import { ServiceWorkerRegister } from '@/components/builder/sw-register'

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains',
  subsets: ['latin'],
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Eramosa - GitHub README Builder',
  description:
    'Craft a polished GitHub profile README with a live preview. Tech badges, stats cards, social links and more — deployable to GitHub Pages or Vercel.',
  keywords: [
    'GitHub README',
    'profile builder',
    'markdown generator',
    'badges',
    'stats cards',
    'developer profile',
  ],
  authors: [{ name: 'Eramosa' }],
  manifest: '/manifest.webmanifest',
  icons: {
    icon: [
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'Eramosa — GitHub README Builder',
    description:
      'Craft a polished GitHub profile README with a live preview — tech badges, stats cards, social links and more.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Eramosa',
    description: 'GitHub profile README builder with live preview.',
  },
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#1e3a8a' },
    { media: '(prefers-color-scheme: dark)', color: '#0d1117' },
  ],
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#1e3a8a" />
        <meta name="color-scheme" content="dark light" />
      </head>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} antialiased bg-background text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster />
          <Sonner />
          <ServiceWorkerRegister />
        </ThemeProvider>
      </body>
    </html>
  )
}
