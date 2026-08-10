'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { captureAttribution } from '@/lib/tracking';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

// Rutas cuyo primer segmento NO corresponde a un producto.
const NON_PRODUCT_ROOTS = new Set([
  'catalogo',
  'checkout',
  'pagar',
  'pedidos',
  'seguimiento',
  'nosotros',
  'reclamos',
  'trabaja-con-nosotros',
]);

/**
 * Registra una vista de página anónima en el backend (POST /api/track/) en cada
 * cambio de ruta. NO envía datos personales. Fire-and-forget: cualquier error se
 * ignora y no bloquea la navegación. No registra las rutas privadas con token
 * (/pagar, /pedidos). Alimenta el panel "Analítica web" del admin.
 */
export default function PageViewTracker() {
  const pathname = usePathname();

  // Captura la fuente (UTM del anuncio) en la primera carga, para atribuir de
  // dónde vino el visitante cuando luego haga clic en WhatsApp.
  useEffect(() => {
    captureAttribution();
  }, []);

  useEffect(() => {
    if (!API_URL || !pathname) return;
    if (pathname.startsWith('/pagar') || pathname.startsWith('/pedidos')) return;

    const segments = pathname.split('/').filter(Boolean);
    const productSlug =
      segments.length >= 1 && !NON_PRODUCT_ROOTS.has(segments[0]) ? segments[0] : '';

    // Solo guardamos el host del referrer y solo si es EXTERNO (para no ensuciar
    // los "orígenes" con la navegación interna del propio sitio).
    let referrer = '';
    try {
      if (document.referrer) {
        const ref = new URL(document.referrer);
        if (ref.host && ref.host !== window.location.host) referrer = ref.host;
      }
    } catch {
      referrer = '';
    }

    try {
      fetch(`${API_URL}/api/track/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: pathname, product_slug: productSlug, referrer }),
        keepalive: true,
      }).catch(() => {});
    } catch {
      /* noop — la analítica nunca debe romper la navegación */
    }
  }, [pathname]);

  return null;
}
