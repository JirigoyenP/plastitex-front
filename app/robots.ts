import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

// Genera /robots.txt. Permite todo el sitio menos las rutas privadas
// (checkout, links de pago y seguimiento por token, y el endpoint interno /api).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/checkout', '/pagar/', '/pedidos/', '/api/'],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
