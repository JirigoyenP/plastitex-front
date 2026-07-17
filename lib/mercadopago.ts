/**
 * Carga e inicialización del SDK de Mercado Pago.
 *
 * La public key se pide al backend en runtime (/api/pagos/mercadopago/config/)
 * en vez de hornearla como NEXT_PUBLIC_*: las variables NEXT_PUBLIC_ de este
 * proyecto son build args del Dockerfile, así que hornearla obligaría a
 * reconstruir la imagen del frontend cada vez que se rote una credencial o se
 * pase de pruebas a producción. Leyéndola del backend, basta reiniciarlo.
 *
 * El script se carga UNA sola vez por sesión y se memoiza: montar dos Bricks
 * (tarjeta y Yape) no debe traer el SDK dos veces.
 */

const SDK_URL = 'https://sdk.mercadopago.com/js/v2';

export interface MercadoPagoConfig {
  enabled: boolean;
  public_key: string;
  mode: 'test' | 'prod';
  yape_max_amount: number;
  locale: string;
  currency: string;
}

/** Instancia del SDK. `any` porque MP no publica tipos para el SDK vanilla. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MPInstance = any;

declare global {
  interface Window {
    MercadoPago?: new (publicKey: string, options?: { locale?: string }) => MPInstance;
  }
}

let sdkPromise: Promise<void> | null = null;

/** Inyecta el <script> del SDK una sola vez. */
function loadSdk(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('El SDK de Mercado Pago solo carga en el navegador.'));
  }
  if (window.MercadoPago) return Promise.resolve();
  if (sdkPromise) return sdkPromise;

  sdkPromise = new Promise<void>((resolve, reject) => {
    // Si otro componente ya inyectó la etiqueta, esperar a ESA en vez de
    // agregar una segunda (montar dos paneles a la vez es un caso real).
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SDK_URL}"]`);
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('No se pudo cargar Mercado Pago.')));
      return;
    }
    const script = document.createElement('script');
    script.src = SDK_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      sdkPromise = null; // permitir reintento si falló la red
      reject(new Error('No se pudo cargar Mercado Pago.'));
    };
    document.body.appendChild(script);
  });

  return sdkPromise;
}

/**
 * Devuelve una instancia del SDK lista para usar.
 * Lanza si el SDK no carga o si la config del backend no llega.
 */
export async function initMercadoPago(config: MercadoPagoConfig): Promise<MPInstance> {
  await loadSdk();
  if (!window.MercadoPago) {
    throw new Error('El SDK de Mercado Pago no quedó disponible.');
  }
  return new window.MercadoPago(config.public_key, { locale: config.locale || 'es-PE' });
}
