import type { MetadataRoute } from 'next';
import { getCategoriesServer, getProductsPaginated } from '@/lib/api';
import type { Product } from '@/types';
import { SITE_URL } from '@/lib/seo';

// Regenera el sitemap cada hora (respaldo). Las signals de Django ya invalidan
// la caché de datos por tag al guardar un producto/categoría.
export const revalidate = 3600;

/** Recorre todas las páginas de /api/products/ y devuelve el listado completo. */
async function getAllProducts(): Promise<Product[]> {
  const all: Product[] = [];
  // Tope de seguridad: 50 páginas × 100 = 5000 productos.
  for (let page = 1; page <= 50; page += 1) {
    const data = await getProductsPaginated({ page, page_size: 100 }).catch(() => null);
    if (!data) break;
    all.push(...data.results);
    if (!data.next) break;
  }
  return all;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([
    getAllProducts(),
    getCategoriesServer().catch(() => []),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE_URL}/catalogo`, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE_URL}/nosotros`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE_URL}/reclamos`, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE_URL}/trabaja-con-nosotros`, changeFrequency: 'monthly', priority: 0.3 },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = categories.map((c) => ({
    url: `${SITE_URL}/catalogo?categoria=${c.slug}`,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  const productRoutes: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_URL}/${p.slug}`,
    lastModified: p.updated_at ?? p.created_at ?? undefined,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...productRoutes];
}
