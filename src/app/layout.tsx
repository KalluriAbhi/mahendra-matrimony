import { Suspense } from 'react';
import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans } from 'next/font/google';
import RouteLoader from '@/components/RouteLoader';
import { ToastProvider } from '@/components/ToastProvider';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-serif',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Mahindra Matrimony — Sacred & Verified Community Matchmaking',
  description:
    'A privacy-first community matrimony platform built on trust, manual verification, Gotra & horoscope harmony, and family dignity.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${cormorant.variable} ${jakarta.variable}`}>
      <body className="font-sans bg-[#FAF7F2] text-[#1E1412] antialiased selection:bg-[#8B1E2B]/15 selection:text-[#8B1E2B]">
        <ToastProvider>
          <Suspense fallback={null}>
            <RouteLoader />
          </Suspense>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
