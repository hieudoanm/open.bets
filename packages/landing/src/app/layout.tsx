import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';
import type { FC, ReactNode } from 'react';
import Navbar from '@/components/molecules/Navbar';
import Footer from '@/components/molecules/Footer';
import { repositoryUrl, siteName, siteUrl } from '@/lib/site';

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      name: 'open.bets',
      url: 'https://hieudoanm.github.io/open.bets/',
      description:
        'An open-source football sportsbook interface and odds explorer.',
    },
    {
      '@type': 'SoftwareApplication',
      name: 'open.bets',
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      description:
        'An open-source football sportsbook interface and odds explorer.',
      url: 'https://hieudoanm.github.io/open.bets/',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

export const metadata: Metadata = {
  title: 'open.bets',
  description:
    'An open-source football sportsbook interface and odds explorer.',
  keywords: [
    'open source sportsbook',
    'football odds',
    'premier league',
    'sports betting demo',
    'football data',
    'open data',
  ],
  authors: [
    { name: 'hieudoan', url: 'https://github.com/hieudoanm/open.bets' },
  ],
  category: 'sports',
  icons: {
    icon: [
      { url: `${BASE}/favicon.ico`, sizes: 'any' },
      { url: `${BASE}/favicon.svg`, type: 'image/svg+xml' },
    ],
  },
  metadataBase: new URL(siteUrl),
  openGraph: {
    type: 'website',
    siteName,
    url: siteUrl,
    title: 'open.bets — open-source football sportsbook demo',
    description:
      'A bet365-style open-source interface for exploring historical football odds, results, tables and market statistics.',
    images: [
      {
        url: `${siteUrl}/og.png`,
        width: 1280,
        height: 640,
        alt: 'open.bets — open-source football sportsbook demo',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'open.bets — open-source football sportsbook demo',
    description:
      'A bet365-style open-source interface for exploring historical football odds, results, tables and market statistics.',
    images: [`${siteUrl}/og.png`],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
};

const inter = Inter({ subsets: ['latin'] });

const NAV_LINKS = [
  { label: 'Sportsbook', href: '/' },
  { label: 'Results', href: '/#results' },
  { label: 'Table', href: '/#table' },
  { label: 'Blog', href: '/blog/' },
];

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('openbets-theme');if(!t){t='openbets-light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

const RootLayout: FC<{ children: ReactNode }> = ({ children }) => (
  <html
    lang="en"
    data-theme="openbets-light"
    suppressHydrationWarning
    className={inter.className}>
    <body className="bg-base-100 text-base-content flex min-h-screen flex-col">
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      <Navbar
        name={siteName}
        logoSrc={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/logo.svg`}
        links={NAV_LINKS}
        githubUrl={repositoryUrl}
      />
      <div className="flex-1">{children}</div>
      <Footer
        name={siteName}
        tagline="Open-source demo · not affiliated with bet365 · no real-money wagering · data: football-data.co.uk"
        githubUrl={repositoryUrl}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
    </body>
  </html>
);

export default RootLayout;
