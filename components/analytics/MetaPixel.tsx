import Script from 'next/script';

/**
 * Píxel de Meta (Facebook/Instagram).
 *
 * Se activa SOLO si existe NEXT_PUBLIC_META_PIXEL_ID. Mientras esté vacío no
 * renderiza nada, así el sitio funciona igual hasta que se cree el píxel en
 * Events Manager y se pegue el ID en el .env.
 *
 * QUÉ MANDA CADA LADO
 * ───────────────────
 * Este píxel manda los eventos del NAVEGADOR: PageView, ViewContent (ver un
 * producto) e InitiateCheckout (abrir el link de pago).
 *
 * El evento Purchase NO se manda desde acá: lo manda el BACKEND vía Conversions
 * API (tienda/meta_capi.py). Dos razones:
 *   1. Los bloqueadores de anuncios y Safari matan entre el 20% y 40% de los
 *      eventos del navegador. Justo el evento que más importa —la venta— sería
 *      el menos confiable.
 *   2. El servidor conoce el monto REAL cobrado; el navegador podría mentir.
 * Como Purchase viaja por un solo camino, no hace falta deduplicar por event_id.
 *
 * Nota de privacidad (Ley N° 29733, Perú): un píxel publicitario debería
 * dispararse solo tras el consentimiento del visitante. Pendiente el banner de
 * cookies que bloquee este script hasta que acepten.
 */
export default function MetaPixel() {
  const pixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (!pixelId) return null;

  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window,document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${pixelId}');
fbq('track', 'PageView');`}
      </Script>
      {/* Respaldo para navegadores sin JavaScript. */}
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          height="1"
          width="1"
          style={{ display: 'none' }}
          alt=""
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
        />
      </noscript>
    </>
  );
}
