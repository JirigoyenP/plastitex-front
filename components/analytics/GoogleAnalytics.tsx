import Script from 'next/script';

/**
 * Google Analytics 4 (GA4). Se activa SOLO si existe NEXT_PUBLIC_GA_ID
 * (formato "G-XXXXXXX"). Mientras esté vacío, no renderiza nada — así el sitio
 * funciona igual hasta que se cree la propiedad GA4 y se pegue el ID en el .env.
 *
 * Nota de privacidad (Ley N° 29733, Perú): para publicidad (pixels de Meta/TikTok)
 * es obligatorio un banner de consentimiento que bloquee los tags hasta aceptar.
 * GA4 de analítica es de menor riesgo, pero se recomienda integrarlo al mismo
 * banner de cookies cuando se implemente.
 */
export default function GoogleAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${gaId}');`}
      </Script>
    </>
  );
}
