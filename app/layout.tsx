import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import SiteMain from '@/components/layout/SiteMain';
import Footer from '@/components/layout/Footer';
import CartSidebar from '@/components/cart/CartSidebar';
import WhatsAppButton from '@/components/ui/WhatsAppButton';
import { getCategoriesServer } from '@/lib/api';
import JsonLd from '@/components/seo/JsonLd';
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics';
import PageViewTracker from '@/components/analytics/PageViewTracker';
import MetaPixel from '@/components/analytics/MetaPixel';
import {
  SITE_URL,
  organizationSchema,
  localBusinessSchema,
  websiteSchema,
} from '@/lib/seo';

// display: 'swap' → no bloquea render mientras carga la fuente
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  // metadataBase → convierte las URLs relativas (canonical, OG) en absolutas.
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Plastitex | Artículos publicitarios y merchandising personalizado en Perú',
    template: '%s | Plastitex',
  },
  description:
    'Fabricantes de artículos publicitarios y merchandising personalizado con tu logo: tomatodos, bolsas, mochilas y pad mouse. Cotiza al por mayor con envío a todo el Perú.',
  keywords: [
    'artículos publicitarios',
    'merchandising',
    'productos personalizados con logo',
    'regalos corporativos',
    'artículos promocionales',
    'merchandising Perú',
    'productos publicitarios al por mayor',
  ],
  applicationName: 'Plastitex',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'es_PE',
    url: SITE_URL,
    siteName: 'Plastitex',
    title: 'Plastitex | Artículos publicitarios y merchandising personalizado',
    description:
      'Merchandising y artículos publicitarios personalizados con tu logo. Envío a todo el Perú.',
    images: [{ url: '/logo-plastitex.webp', alt: 'Plastitex' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Plastitex | Artículos publicitarios y merchandising',
    description: 'Merchandising personalizado con tu logo. Envío a todo el Perú.',
    images: ['/logo-plastitex.webp'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-snippet': -1,
      'max-video-preview': -1,
    },
  },
  icons: {
    icon: '/isotipo-plastitex.png',
    shortcut: '/isotipo-plastitex.png',
    apple: '/isotipo-plastitex.png',
  },
};

// Viewport separado de metadata (Next.js 14+)
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1B2B5E', // brand-navy → color de la barra del navegador en móvil
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Cargar categorías una sola vez en el layout para alimentar el sub-nav.
  const categories = await getCategoriesServer().catch(() => []);

  return (
    // suppressHydrationWarning → evita mismatch de hidratación por extensiones del browser
    <html lang="es" className={inter.variable} suppressHydrationWarning>
      <body className="bg-white text-gray-900 antialiased font-sans">
        <GoogleAnalytics />
        <MetaPixel />
        <PageViewTracker />
        {/* Datos estructurados globales: identidad de marca, sitio y local físico. */}
        <JsonLd data={[organizationSchema(), websiteSchema(), localBusinessSchema()]} />
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-brand-navy focus:text-white focus:px-4 focus:py-2 focus:rounded-full focus:text-sm focus:font-semibold">
          Saltar al contenido
        </a>
        <Navbar categories={categories} />
        <CartSidebar />
        <WhatsAppButton />
        <SiteMain>
          {children}
        </SiteMain>
        <Footer />
      </body>
    </html>
  );
}
