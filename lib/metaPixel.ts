/**
 * Helpers para disparar eventos del píxel de Meta.
 *
 * Todos son seguros de llamar aunque el píxel no esté configurado o no haya
 * cargado: si `fbq` no existe, no hacen nada. Así ninguna página se rompe por
 * un bloqueador de anuncios ni por un .env sin el ID.
 *
 * El evento Purchase NO está acá: lo manda el backend por Conversions API
 * (ver components/analytics/MetaPixel.tsx para el porqué).
 */

type FbqArgs = [string, string, Record<string, unknown>?];

declare global {
  interface Window {
    fbq?: (...args: FbqArgs) => void;
  }
}

function track(evento: string, datos?: Record<string, unknown>) {
  if (typeof window === 'undefined' || typeof window.fbq !== 'function') return;
  try {
    window.fbq('track', evento, datos);
  } catch {
    // Un fallo del píxel nunca puede romper la navegación del cliente.
  }
}

/**
 * El visitante vio la ficha de un producto.
 *
 * `content_ids` debe coincidir EXACTO con el `id` del feed de catálogo, o Meta
 * no puede relacionar la visita con el producto anunciado.
 */
export function trackViewContent(producto: {
  id: number | string;
  name: string;
  price: number | string;
}) {
  track('ViewContent', {
    content_ids: [String(producto.id)],
    content_name: producto.name,
    content_type: 'product',
    value: Number(producto.price) || 0,
    currency: 'PEN',
  });
}

/** El cliente abrió su link de pago: está a un paso de comprar. */
export function trackInitiateCheckout(monto: number | string, pedidoId?: number) {
  track('InitiateCheckout', {
    value: Number(monto) || 0,
    currency: 'PEN',
    ...(pedidoId ? { content_ids: [String(pedidoId)] } : {}),
  });
}

/** El visitante pidió una cotización: es el lead que de verdad vale en B2B. */
export function trackLead(valorEstimado?: number) {
  track('Lead', {
    currency: 'PEN',
    ...(valorEstimado ? { value: valorEstimado } : {}),
  });
}
