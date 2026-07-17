import type { ProductDetail } from '@/types';
import { COMPANY, WHATSAPP } from '@/lib/config';

// ─── URL base pública del storefront ──────────────────────────────────────────
// Se usa para canonical, sitemap, OpenGraph y datos estructurados (JSON-LD).
// Debe apuntar al dominio real del sitio (NO al de la API). Si la variable no
// está definida, cae al dominio de producción para no romper el build.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://tienda.plastitex.pe'
).replace(/\/+$/, '');

export const SITE_NAME = 'Plastitex';
export const LEGAL_NAME = 'Plastitex del Perú S.A.C.';
export const RUC = '20609204002';

// Imagen por defecto para compartir en redes (OpenGraph). Reemplázala por una
// imagen 1200×630 de marca en /public/og-default.jpg para mejores previews.
export const DEFAULT_OG_IMAGE = '/logo-plastitex.webp';

// Redes sociales de la empresa. Rellena estas URLs cuando existan (Facebook,
// Instagram, TikTok) — alimentan el `sameAs` de la ficha de empresa (Organization),
// que Google usa para el Panel de Conocimiento / E-E-A-T.
export const SOCIAL_LINKS: string[] = [
  // 'https://www.facebook.com/plastitex',
  // 'https://www.instagram.com/plastitex',
  // 'https://www.tiktok.com/@plastitex',
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Convierte una ruta relativa en URL absoluta contra SITE_URL. Deja intactas
 *  las URLs que ya son absolutas (http/https). */
export function absoluteUrl(path = '/'): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith('/') ? '' : '/'}${path}`;
}

/** Normaliza espacios y recorta un texto a `max` caracteres para meta descriptions. */
export function clampText(text: string, max = 155): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

type JsonLd = Record<string, unknown>;

// ─── Organization (identidad de marca, en todas las páginas) ──────────────────

export function organizationSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: LEGAL_NAME,
    alternateName: SITE_NAME,
    url: SITE_URL,
    logo: absoluteUrl('/logo-plastitex.webp'),
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    email: COMPANY.email,
    telephone: `+${WHATSAPP.phone}`,
    taxID: RUC,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jr. Áncash 919',
      addressLocality: 'Lima',
      addressRegion: 'Lima',
      postalCode: '15001',
      addressCountry: 'PE',
    },
    ...(SOCIAL_LINKS.length ? { sameAs: SOCIAL_LINKS } : {}),
  };
}

// ─── LocalBusiness / Store (local físico, para el paquete local de Google) ─────

export function localBusinessSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': `${SITE_URL}/#localbusiness`,
    name: SITE_NAME,
    image: absoluteUrl(DEFAULT_OG_IMAGE),
    logo: absoluteUrl('/logo-plastitex.webp'),
    url: SITE_URL,
    email: COMPANY.email,
    telephone: `+${WHATSAPP.phone}`,
    priceRange: 'S/S/S/',
    currenciesAccepted: 'PEN',
    areaServed: { '@type': 'Country', name: 'Perú' },
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Jr. Áncash 919',
      addressLocality: 'Lima',
      addressRegion: 'Lima',
      postalCode: '15001',
      addressCountry: 'PE',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
        opens: '08:00',
        closes: '18:00',
      },
    ],
    ...(SOCIAL_LINKS.length ? { sameAs: SOCIAL_LINKS } : {}),
  };
}

// ─── Product (una por página de producto → precio/disponibilidad en el SERP) ───

export function productSchema(product: ProductDetail): JsonLd {
  const url = absoluteUrl(`/${product.slug}`);
  const image = product.image ? absoluteUrl(product.image) : absoluteUrl(DEFAULT_OG_IMAGE);
  const price = Number(product.starting_price || product.base_price || 0);
  const availability =
    product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/PreOrder';

  const additionalProperty: JsonLd[] = [];
  if (product.material)
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Material', value: product.material });
  if (product.capacity_ml)
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Capacidad', value: `${product.capacity_ml} ml` });
  if (product.height_cm)
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Alto', value: `${product.height_cm} cm` });
  if (product.diameter_cm)
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Diámetro', value: `${product.diameter_cm} cm` });
  if (product.weight_grams)
    additionalProperty.push({ '@type': 'PropertyValue', name: 'Peso', value: `${product.weight_grams} g` });

  const description = clampText(
    product.description ||
      `${product.name} personalizable con tu logo. Artículo publicitario y merchandising de ${SITE_NAME}. Cotiza al por mayor con envío a todo el Perú.`,
    500,
  );

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description,
    image: [image],
    sku: String(product.id),
    mpn: String(product.id),
    brand: { '@type': 'Brand', name: SITE_NAME },
    ...(product.category?.name ? { category: product.category.name } : {}),
    ...(additionalProperty.length ? { additionalProperty } : {}),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'PEN',
      price: price.toFixed(2),
      availability,
      itemCondition: 'https://schema.org/NewCondition',
      seller: { '@type': 'Organization', name: LEGAL_NAME },
    },
  };
}

// ─── BreadcrumbList (miga de pan en el SERP + contexto de jerarquía) ───────────

export function breadcrumbSchema(items: { name: string; url: string }[]): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

// ─── WebSite (habilita el sitelinks searchbox y nombra el sitio) ──────────────

export function websiteSchema(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    name: SITE_NAME,
    url: SITE_URL,
    inLanguage: 'es-PE',
    publisher: { '@id': `${SITE_URL}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${SITE_URL}/catalogo?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}
