import type { Metadata } from 'next';

import ClickSpark from '@/components/ClickSpark';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_ORIGIN || 'http://127.0.0.1:3000'),
  title: 'Q-Bold',
  description:
    'Q-Bold helps businesses grow through digital marketing, social media promotion, organic marketing, paid advertising, branding, lead generation, and growth-focused strategies.',
  icons: {
    icon: { url: '/qbold-bird-favicon.png', type: 'image/png' },
    shortcut: { url: '/qbold-bird-favicon.png', type: 'image/png' },
    apple: { url: '/qbold-bird-favicon.png', type: 'image/png' },
  },
  openGraph: {
    title: 'Q-Bold | Digital Promotion & Business Growth',
    description:
      'Q-Bold helps businesses grow through digital marketing, social promotion, organic marketing, paid advertising, branding, and lead generation.',
    type: 'website',
    images: [{ url: '/logo.jpg', width: 1024, height: 1024, alt: 'Q-Bold logo' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Q-Bold',
    description: 'Digital Promotion Built for Business Growth.',
    images: ['/logo.jpg'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* The App Router root layout applies this font stylesheet to every page. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;0,800;1,600&family=Poppins:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <noscript>
          <style>{`[data-anim],.m-item{opacity:1!important;transform:none!important}.reveal-lines .line{overflow:visible}`}</style>
        </noscript>
      </head>
      <body>
        <ClickSpark sparkColor="#bd3868" sparkCount={8} sparkSize={12} sparkRadius={30} duration={450}>{children}</ClickSpark>


      </body>
    </html>
  );
}