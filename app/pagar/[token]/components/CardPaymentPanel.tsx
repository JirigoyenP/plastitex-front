'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader2, XCircle } from 'lucide-react';
import { getMercadoPagoConfig, payPaymentLink } from '@/lib/api';
import { initMercadoPago } from '@/lib/mercadopago';
import type { PaymentLink } from '@/types';
import PaymentSuccess from './PaymentSuccess';
import PaymentInReview from './PaymentInReview';
import { SecureHeader, SecurityBadges } from './SecurityBadges';

interface Props {
  link: PaymentLink;
  token: string;
  onPaid?: () => void;
}

type Phase = 'loading' | 'ready' | 'processing' | 'approved' | 'in_review' | 'error';

/**
 * Cobro con tarjeta usando el CARD PAYMENT BRICK de Mercado Pago.
 *
 * Es el brick dedicado a tarjetas, no el Payment Brick genérico. El Payment
 * Brick es el de "todos los medios de pago" y espera que se le declaren los
 * tipos permitidos; su `allowedPaymentTypes` interno arranca en `[]` y, al
 * pedirle solo tarjetas vía `customization.paymentMethods`, nunca se llenaba:
 * toda tarjeta caía entonces en `payment_method_not_in_allowed_types` ("no
 * pudimos obtener la información de pago"). El Card Payment Brick es tarjetas
 * por definición, así que ese camino de código no existe.
 *
 * Los datos de la tarjeta NUNCA pasan por nuestro servidor: el Brick los
 * tokeniza contra Mercado Pago y al backend solo le llega un token de un solo
 * uso. Eso es lo que mantiene a Plastitex fuera del alcance de PCI-DSS.
 */
export default function CardPaymentPanel({ link, token, onPaid }: Props) {
  const [phase, setPhase] = useState<Phase>('loading');
  const [error, setError] = useState('');
  // Código de error crudo del Brick. Se muestra aparte del mensaje al cliente:
  // el cliente ve algo entendible, el equipo ve el código para depurar.
  const [brickError, setBrickError] = useState('');
  // Datos que devuelve el cobro y necesitan las pantallas finales.
  const [resultado, setResultado] = useState<{ code?: string; tracking?: string }>({});
  const containerId = 'mp-card-brick';

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const controllerRef = useRef<any>(null);
  // El Brick se monta en un efecto asíncrono; si el componente se desmonta
  // antes de que termine, hay que evitar tocar estado de un componente muerto.
  const aliveRef = useRef(true);
  // Guarda contra doble montaje: si el efecto se dispara otra vez antes de que
  // el Brick termine de construirse, se crearían DOS sobre el mismo contenedor
  // y el que responde no sería el que se ve.
  const mountingRef = useRef(false);
  // `onPaid` vía ref para llamarlo siempre actualizado sin meterlo en las
  // dependencias del efecto (remontaría el Brick y borraría lo ya tecleado).
  const onPaidRef = useRef(onPaid);
  useEffect(() => { onPaidRef.current = onPaid; }, [onPaid]);

  useEffect(() => {
    aliveRef.current = true;
    if (mountingRef.current) return;
    mountingRef.current = true;

    (async () => {
      try {
        const config = await getMercadoPagoConfig();
        if (!aliveRef.current) return;
        if (!config?.enabled) {
          setError('Los pagos con tarjeta no están disponibles en este momento.');
          setPhase('error');
          return;
        }

        const mp = await initMercadoPago(config);
        if (!aliveRef.current) return;

        const bricks = mp.bricks();
        controllerRef.current = await bricks.create('cardPayment', containerId, {
          initialization: {
            amount: Number(link.amount_to_pay),
            // Con un correo VÁLIDO el Brick oculta ese campo: un campo menos que
            // teclear y menos scroll para llegar al botón de pagar. Se omite la
            // clave `payer` por completo si no hay correo — mandar
            // `{email: undefined}` rompe el Brick (cree que recibió un pagador y
            // luego no lo encuentra).
            ...(link.customer_email ? { payer: { email: link.customer_email } } : {}),
          },
          callbacks: {
            onReady: () => {
              if (aliveRef.current) setPhase('ready');
            },
            // OJO: el Card Payment Brick entrega `cardData` DIRECTO, no
            // `{ formData }` como el Payment Brick.
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onSubmit: async (cardData: any) => {
              setPhase('processing');
              setError('');
              setBrickError('');
              try {
                // Se manda el token, NO el monto: el servidor lo recalcula.
                const res = await payPaymentLink(token, {
                  method: 'card',
                  token: cardData.token,
                  payment_method_id: cardData.payment_method_id,
                  issuer_id: cardData.issuer_id ? String(cardData.issuer_id) : undefined,
                  installments: cardData.installments ?? 1,
                  payer_email: cardData.payer?.email || link.customer_email || undefined,
                  payer_identification: cardData.payer?.identification,
                });

                if (!aliveRef.current) return;
                setResultado({ code: res.operation_code, tracking: res.tracking_token });
                setPhase(res.status === 'approved' ? 'approved' : 'in_review');
                onPaidRef.current?.();
              } catch (err) {
                if (!aliveRef.current) return;
                setError(apiError(err));
                setPhase('ready');
                // Rechazar para que el Brick permita corregir y reintentar.
                throw err;
              }
            },
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onError: (err: any) => {
              if (!aliveRef.current) return;
              console.error('Card Payment Brick:', err);
              // El Brick reporta también errores de validación del formulario
              // (campo vacío, etc.): esos no son fallas y no deben ensuciar la
              // pantalla. Solo se muestran los que impiden cobrar, con su
              // código y `details` — sin eso, depurar es adivinar.
              const causa = err?.cause ?? err?.type ?? '';
              const FATALES = [
                'missing_payment_information',
                'get_card_bin_payment_methods_failed',
                'get_payment_installments_failed',
                'get_card_issuers_failed',
                'card_token_creation_failed',
                'fields_setup_failed',
              ];
              if (FATALES.includes(causa)) {
                setBrickError([causa, err?.message, err?.details].filter(Boolean).join(' — '));
              }
            },
          },
        });
      } catch {
        if (!aliveRef.current) return;
        setError('No pudimos cargar el formulario de pago. Revisa tu conexión e inténtalo de nuevo.');
        setPhase('error');
      }
    })();

    return () => {
      aliveRef.current = false;
      mountingRef.current = false;
      // Sin unmount, volver a abrir el panel falla: el contenedor queda tomado.
      controllerRef.current?.unmount?.();
      controllerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [link.amount_to_pay, token]);

  // Estados finales: pantallas dedicadas con resumen, correo y WhatsApp.
  if (phase === 'approved')
    return <PaymentSuccess link={link} operationCode={resultado.code} trackingToken={resultado.tracking} />;
  if (phase === 'in_review')
    return <PaymentInReview link={link} operationCode={resultado.code} />;

  return (
    <div className="space-y-3">
      {/* La confianza va ARRIBA, compacta: el cliente decide si confía antes de
          teclear su tarjeta, no después de bajar hasta el pie. */}
      {phase !== 'loading' && (
        <SecureHeader
          title="Pago seguro con Mercado Pago"
          subtitle="Tus datos de tarjeta viajan cifrados directo a Mercado Pago. Plastitex nunca los ve ni los guarda."
        />
      )}

      {phase === 'loading' && (
        <div className="flex items-center justify-center gap-2 py-8 text-sm text-gray-500">
          <Loader2 size={16} className="animate-spin" />
          Cargando formulario seguro…
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3">
          <XCircle size={16} className="mt-0.5 shrink-0 text-rose-500" />
          <p className="text-xs font-semibold text-rose-800">{error}</p>
        </div>
      )}

      {brickError && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-2.5">
          <p className="text-[11px] font-semibold text-amber-900">
            Mercado Pago no pudo procesar esta tarjeta.
          </p>
          <p className="mt-0.5 break-all font-mono text-[10px] text-amber-700">{brickError}</p>
        </div>
      )}

      {/* El Brick se inyecta acá. Se mantiene montado aunque `phase` cambie:
          desmontarlo entre estados obligaría a recrearlo y perder los datos. */}
      <div id={containerId} className={phase === 'error' ? 'hidden' : ''} />

      {phase === 'processing' && (
        <div className="flex items-center justify-center gap-2 py-2 text-sm text-gray-600">
          <Loader2 size={16} className="animate-spin" />
          Procesando tu pago… no cierres esta ventana.
        </div>
      )}

      {phase === 'ready' && <SecurityBadges className="pt-1" />}
    </div>
  );
}

function apiError(err: unknown): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyErr = err as any;
  return (
    anyErr?.response?.data?.error ||
    'No pudimos procesar tu pago. Inténtalo de nuevo.'
  );
}
