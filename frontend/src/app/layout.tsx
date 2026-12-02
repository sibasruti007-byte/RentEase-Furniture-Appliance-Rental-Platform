import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/components/providers/Providers';
import { Header } from '@/components/common/Header';
import { Footer } from '@/components/common/Footer';
import { MobileBottomNavigation } from '@/components/common/MobileBottomNavigation';

export const metadata: Metadata = {
  title: 'RentEase | Monthly Furniture & Appliance Rental Platform',
  description:
    'Rent premium furniture and home appliances on affordable monthly tenures in Bengaluru, Mumbai, Delhi NCR, and Pune. Free delivery, installation, and zero maintenance fees.',
  keywords: 'furniture rental, appliance rental, rent fridge, rent bed, rent sofa, rent Bangalore, rent Mumbai',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="flex flex-col min-h-screen bg-stone-50 text-stone-900 antialiased selection:bg-teal-100 selection:text-teal-900">
        <Providers>
          <Header />
          <main className="flex-1 pb-16 md:pb-0">{children}</main>
          <Footer />
          <MobileBottomNavigation />
        </Providers>
      </body>
    </html>
  );
}
