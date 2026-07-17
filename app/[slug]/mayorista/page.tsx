import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getProductBySlugServer, cacheOptions } from '@/lib/api';
import type { LogoSurcharge } from '@/types';
import JsonLd from '@/components/seo/JsonLd';
import {
  productSchema,
  breadcrumbSchema,
  clampText,
  DEFAULT_OG_IMAGE,
} from '@/lib/seo';
import ProductPageClient from '../ProductPageClient';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export const revalidate = 60;

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

async function getLogoSurchargesServer(): Promise<LogoSurcharge[]> {
  const res = await fetch(`${BASE_URL}/api/logo-surcharges/`, cacheOptions(['logo-surcharges'], 60));
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlugServer(slug);

  if (!product) {
    return { title: 'Producto no encontrado', robots: { index: false, follow: false } };
  }

  const title = `${product.name} al por mayor`;
  const description = clampText(
    `Compra ${product.name} al por mayor personalizado con tu logo. Precios mayoristas, ` +
      `técnicas de personalización y envío a todo el Perú. Cotiza con Plastitex.`,
  );
  const url = `/${product.slug}/mayorista`;
  const image = product.image ?? DEFAULT_OG_IMAGE;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      url,
      title: `${title} | Plastitex`,
      description,
      images: [{ url: image, alt: product.name }],
    },
  };
}

export default async function WholesaleProductPage({ params }: PageProps) {
  const { slug } = await params;

  const product = await getProductBySlugServer(slug);
  if (!product) notFound();

  const surcharges = await getLogoSurchargesServer().catch((): LogoSurcharge[] => []);

  const breadcrumb = breadcrumbSchema([
    { name: 'Inicio', url: '/' },
    { name: 'Catálogo', url: '/catalogo' },
    ...(product.category
      ? [{ name: product.category.name, url: `/catalogo?categoria=${product.category.slug}` }]
      : []),
    { name: `${product.name} (mayorista)`, url: `/${product.slug}/mayorista` },
  ]);

  return (
    <>
      <JsonLd data={[productSchema(product), breadcrumb]} />
      <ProductPageClient product={product} surcharges={surcharges} wholesale />
    </>
  );
}
