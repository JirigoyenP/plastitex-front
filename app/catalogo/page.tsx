import type { Metadata } from 'next';
import {
  getProductsPaginated,
  getCategoriesServer,
  type ProductFilters,
} from '@/lib/api';
import CatalogoContent from './CatalogoContent';

interface PageProps {
  searchParams: Promise<{
    category?: string;
    categoria?: string;
    search?: string;
    q?: string;
    min_price?: string;
    max_price?: string;
    in_stock?: string;
    featured?: string;
    allows_logo?: string;
    ordering?: string;
    page?: string;
    mayorista?: string;
  }>;
}

export const revalidate = 30;

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const categoria = params.categoria ?? params.category;
  // ¿Hay filtros además de la categoría? (búsqueda, precio, orden, página>1, etc.)
  const hasOtherFilters = Boolean(
    params.search ||
      params.q ||
      params.min_price ||
      params.max_price ||
      params.in_stock ||
      params.featured ||
      params.allows_logo ||
      params.ordering ||
      (params.page && Number(params.page) > 1) ||
      params.mayorista,
  );

  // Página de categoría "limpia" → landing indexable y valiosa para SEO.
  if (categoria && !hasOtherFilters) {
    const categories = await getCategoriesServer().catch(() => []);
    const cat = categories.find((c) => c.slug === categoria);
    const name = cat?.name ?? categoria;
    const title = `${name} — Artículos publicitarios personalizados`;
    const description = `Catálogo de ${name} personalizables con tu logo. Merchandising al por mayor con envío a todo el Perú. Cotiza con Plastitex.`;
    return {
      title,
      description,
      alternates: { canonical: `/catalogo?categoria=${categoria}` },
      openGraph: {
        type: 'website',
        title: `${title} | Plastitex`,
        description,
        url: `/catalogo?categoria=${categoria}`,
      },
    };
  }

  // Vistas filtradas/paginadas/búsqueda → no indexar (evita duplicados), sí seguir enlaces.
  if (hasOtherFilters) {
    return {
      title: 'Catálogo',
      robots: { index: false, follow: true },
      alternates: { canonical: categoria ? `/catalogo?categoria=${categoria}` : '/catalogo' },
    };
  }

  const title = 'Catálogo de artículos publicitarios y merchandising';
  const description =
    'Explora el catálogo completo de Plastitex: mugs, tomatodos, botellas, USB, textiles y más, personalizables con tu logo. Envío a todo el Perú.';
  return {
    title,
    description,
    alternates: { canonical: '/catalogo' },
    openGraph: {
      type: 'website',
      title: `${title} | Plastitex`,
      description,
      url: '/catalogo',
    },
  };
}

function isValidOrdering(v: unknown): v is ProductFilters['ordering'] {
  return (
    v === 'base_price' ||
    v === '-base_price' ||
    v === 'name' ||
    v === '-name' ||
    v === 'created_at' ||
    v === '-created_at'
  );
}

export default async function CatalogoPage({ searchParams }: PageProps) {
  const params = await searchParams;

  const filters: ProductFilters = {
    category: params.category ?? params.categoria,
    search: params.search ?? params.q,
    min_price: params.min_price ? Number(params.min_price) : undefined,
    max_price: params.max_price ? Number(params.max_price) : undefined,
    in_stock: params.in_stock === 'true' || params.in_stock === '1',
    featured: params.featured === 'true' || params.featured === '1',
    allows_logo: params.allows_logo === 'true' || params.allows_logo === '1',
    ordering: isValidOrdering(params.ordering) ? params.ordering : '-created_at',
    page: params.page ? Math.max(1, Number(params.page)) : 1,
    page_size: 24,
  };

  const initialData = await getProductsPaginated(filters);
  const categories = await getCategoriesServer().catch(() => []);

  const priceRange = { min: 0, max: 200 };

  return (
    <CatalogoContent
      initialData={initialData}
      categories={categories}
      priceRange={priceRange}
      wholesale={params.mayorista === '1' || params.mayorista === 'true'}
    />
  );
}