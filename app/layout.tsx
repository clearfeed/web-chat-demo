import type { Metadata } from 'next'
import './globals.css'
import Script from 'next/script'

export const metadata: Metadata = {
  title: 'ClearFeed Chat Demo',
  description: 'Demo website with ClearFeed chat widget',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        {/* ClearFeed Chat Widget Script */}
        <Script
          src="https://cdn.clearfeed.app/chat-widget.js"
          strategy="beforeInteractive"
        />
      </body>
    </html>
  )
}
