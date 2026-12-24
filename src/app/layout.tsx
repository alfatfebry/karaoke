import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const jakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-jakarta',
});

export const metadata: Metadata = {
  title: 'KaraokeGo — Modern Synced Karaoke',
  description:
    'Web karaoke modern ala Spotify & JOOX dengan lirik sinkron dan kontrol nada.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='id' className='dark'>
      <body
        className={`${jakartaSans.variable} font-sans bg-[#09090b] text-zinc-100 antialiased selection:bg-emerald-400/30 selection:text-emerald-200`}
      >
        {children}
      </body>
    </html>
  );
}
