/**
 * tracking.ts — Analítica de interacciones (clic a WhatsApp / cotización).
 *
 * Un solo lugar que, al hacer clic en WhatsApp, dispara las TRES capas a la vez:
 *   1) Analítica propia  → POST /api/track/event/ (tu BD + panel del admin).
 *   2) Píxel de Meta      → evento 'Contact' (aparece en Events Manager, optimiza
 *      tus anuncios), deduplicado con el CAPI del servidor por event_id.
 *   3) Google Analytics 4 → evento (si NEXT_PUBLIC_GA_ID está configurado).
 *
 * Fuente del visitante: se captura el UTM del anuncio en la primera visita
 * (captureAttribution) y se guarda en localStorage para toda la sesión; así el
 * clic a WhatsApp sabe que vino de Facebook aunque el clic ocurra páginas después.
 *
 * Todo es best-effort: si algo falla, nunca rompe la navegación.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const ATTRIB_KEY = 'ptx_attrib';

type Attribution = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
};

function readCookie(name: string): string {
  if (typeof document === 'undefined') return '';
  const m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : '';
}

function externalReferrerHost(): string {
  try {
    if (typeof document !== 'undefined' && document.referrer) {
      const ref = new URL(document.referrer);
      if (ref.host && ref.host !== window.location.host) return ref.host;
    }
  } catch {
    /* noop */
  }
  return '';
}

function uuid(): string {
  try {
    return crypto.randomUUID();
  } catch {
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}

/**
 * Captura la atribución (UTM) en la primera visita y la persiste. Llamar una vez
 * al cargar el sitio. Si el link trae ?utm_source=..., lo guarda (y sobreescribe
 * uno anterior, porque es la campaña más reciente que trajo al cliente).
 */
export function captureAttribution(): void {
  if (typeof window === 'undefined') return;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get('utm_source');
    if (utmSource) {
      const attrib: Attribution = { utm_source: utmSource.slice(0, 100) };
      const medium = params.get('utm_medium');
      const campaign = params.get('utm_campaign');
      if (medium) attrib.utm_medium = medium.slice(0, 100);
      if (campaign) attrib.utm_campaign = campaign.slice(0, 100);
      localStorage.setItem(ATTRIB_KEY, JSON.stringify(attrib));
    }
  } catch {
    /* noop */
  }
}

function getAttribution(): Attribution {
  try {
    return JSON.parse(localStorage.getItem(ATTRIB_KEY) || '{}');
  } catch {
    return {};
  }
}

export type InteractionType = 'whatsapp_click' | 'quote_request';

/**
 * Registra una interacción (clic a WhatsApp / cotización) en las tres capas.
 * @param eventType tipo de interacción
 * @param opts.location dónde ocurrió el clic (floating, product, footer, ...)
 * @param opts.productSlug producto asociado, si aplica
 */
export function trackInteraction(
  eventType: InteractionType,
  opts: { location?: string; productSlug?: string } = {},
): void {
  if (typeof window === 'undefined') return;

  const eventId = uuid();
  const attrib = getAttribution();
  const referrer = externalReferrerHost();

  // ── 1) Analítica propia (backend) ──
  try {
    fetch(`${API_URL}/api/track/event/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_type: eventType,
        location: opts.location || '',
        path: window.location.pathname,
        product_slug: opts.productSlug || '',
        referrer,
        utm_source: attrib.utm_source || '',
        utm_medium: attrib.utm_medium || '',
        utm_campaign: attrib.utm_campaign || '',
        event_id: eventId,
        fbp: readCookie('_fbp'),
        fbc: readCookie('_fbc'),
      }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    /* noop */
  }

  // ── 2) Píxel de Meta — 'Contact' (deduplicado con el CAPI por eventID) ──
  try {
    const fbq = (window as unknown as { fbq?: (...a: unknown[]) => void }).fbq;
    fbq?.('track', 'Contact', {}, { eventID: eventId });
  } catch {
    /* noop */
  }

  // ── 3) Google Analytics 4 (si está activo) ──
  try {
    const gtag = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
    gtag?.('event', eventType === 'quote_request' ? 'generate_lead' : 'contact', {
      method: 'whatsapp',
      source: attrib.utm_source || referrer || 'direct',
      location: opts.location || '',
    });
  } catch {
    /* noop */
  }
}
