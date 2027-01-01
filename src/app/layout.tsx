import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import type { ReactNode } from 'react';
import { GlassRoot } from '@/components/glass/GlassRoot';
import { Shell } from '@/components/Shell';
import { LOOK_BOOT } from '@/lib/theme-boot';
import './globals.css';

const jakarta = localFont({ src: './fonts/plus-jakarta-sans-latin-wght-normal.woff2', weight: '200 800', display: 'swap', variable: '--font-jakarta', preload: true });
const jakartaExt = localFont({ src: './fonts/plus-jakarta-sans-latin-ext-wght-normal.woff2', weight: '200 800', display: 'swap', variable: '--font-jakarta-ext', preload: false, declarations: [{ prop: 'unicode-range', value: 'U+0100-02BA, U+1E00-1E9F, U+20A0-20C0' }] });
const mono = localFont({ src: './fonts/jetbrains-mono-latin-wght-normal.woff2', weight: '100 800', display: 'swap', variable: '--font-jetbrains-mono', preload: false });

const about = 'A free DSA sheet for placements and product companies: patterns, full solutions in C++, C, Java and Python, daily quests and revision that makes it stick.';
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sj-dsa.vercel.app'),
  title: { default: 'SJ DSA | One sheet for any company', template: '%s | SJ DSA' },
  description: about,
  applicationName: 'SJ DSA',
  openGraph: { title: 'SJ DSA', description: about, siteName: 'SJ DSA', type: 'website', locale: 'en_IN' },
  twitter: { card: 'summary_large_image' },
  manifest: '/manifest.webmanifest',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#12081f' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" data-theme="dark" data-palette="violet" data-glass-style="liquid" data-engine="liquid" data-motion="full" suppressHydrationWarning className={`${jakarta.variable} ${jakartaExt.variable} ${mono.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: LOOK_BOOT }} /></head>
      <body>
        <GlassRoot />
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
