// src/app/layout.tsx

import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import './globals.css';
import Providers from '@/components/Providers';
import Header from '@/components/Header';

const geist = Geist({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '영화 정보 앱',
  description: 'TMDB 기반 영화 정보 서비스',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className={geist.className}>
        <Providers>
          <Header />
          <main className='max-w-6xl mx-auto px-6 py-8'>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
