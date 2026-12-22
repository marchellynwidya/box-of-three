import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Inter, Caveat } from 'next/font/google';
import './globals.css';

const head = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-head' });
const body = Inter({ subsets: ['latin'], variable: '--font-body' });
const hand = Caveat({ subsets: ['latin'], variable: '--font-hand' });

export const metadata: Metadata = { title: 'Kotak Kenangan', description: 'Satu kotak, sejuta cerita.' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${head.variable} ${body.variable} ${hand.variable}`}>
      <body className="font-body">{children}</body>
    </html>
  );
}
