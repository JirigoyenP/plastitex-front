'use client';

import { useState, useEffect, useCallback } from 'react';
import { RefreshCw } from 'lucide-react';
import { getPaymentLinkByToken } from '@/lib/api';
import type { PaymentLink } from '@/types';
import LinkStatusBanner from './components/LinkStatusBanner';
import PaymentSummary from './components/PaymentSummary';
import PaymentMethods from './components/PaymentMethods';
import PaymentSuccess from './components/PaymentSuccess';

interface PaymentLinkClientProps {
  initialLink: PaymentLink;
  token: string;
}

export default function PaymentLinkClient({ initialLink, token }: PaymentLinkClientProps) {
  const [link, setLink] = useState<PaymentLink>(initialLink);
  // Arranca en null y se llena tras montar. NO puede inicializarse con new Date():
  // el servidor renderiza en UTC y el navegador en America/Lima, así que el texto
  // sale distinto en cada lado, React aborta la hidratación (error #425/#422) y
  // vuelve a montar todo el árbol. Eso remontaba el Payment Brick por segunda vez
  // sobre el mismo contenedor y lo dejaba inservible.
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const updated = await getPaymentLinkByToken(token);
      if (updated) {
        setLink(updated);
        setLastUpdated(new Date());
      }
    } catch {
      // Silencioso
    } finally {
      setIsRefreshing(false);
    }
  }, [token]);

  // Marca la hora recién en el cliente (ver comentario de `lastUpdated`).
  useEffect(() => {
    setLastUpdated(new Date());
  }, []);

  // Polling cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      refresh();
    }, 30000);
    return () => clearInterval(interval);
  }, [refresh]);

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-6 text-center sm:text-left sm:flex sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Pago seguro</h1>
            <p className="mt-0.5 text-xs text-gray-500 sm:text-sm">
              Plastitex · Link de pago {link.link_type.toLowerCase()}
            </p>
          </div>
        </div>

        {/* Estado del link */}
        <div className="mb-6">
          <LinkStatusBanner
            isActive={link.is_active}
            isUsed={!link.is_active && new Date(link.expires_at) > new Date()}
            expiresAt={link.expires_at}
          />
        </div>

        {/* Dos columnas en desktop */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
          {/* Columna izquierda: Resumen del pedido */}
          <div className="lg:col-span-3">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <PaymentSummary link={link} />
            </div>
          </div>

          {/* Columna derecha: métodos de pago o, si ya pagó, su comprobante.
              Quien vuelve al link después de pagar necesita su código de
              operación, el seguimiento y el WhatsApp — no una franja de "link
              usado". Sin redirección acá: entró por su cuenta, no lo echamos. */}
          <div className="lg:col-span-2">
            {link.is_paid ? (
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <PaymentSuccess
                  link={link}
                  operationCode={link.paid_operation_code}
                  trackingToken={link.tracking_token}
                  autoRedirect={false}
                />
              </div>
            ) : link.is_active ? (
              <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
                <PaymentMethods link={link} token={token} onSubmitted={refresh} />
              </div>
            ) : null}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-between text-xs text-gray-400">
          <span>
            {lastUpdated
              ? `Última actualización: ${lastUpdated.toLocaleTimeString('es-PE', {
                  hour: '2-digit', minute: '2-digit', timeZone: 'America/Lima',
                })}`
              : ' '}
          </span>
          <button
            onClick={refresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-1 hover:text-gray-600 disabled:opacity-50 transition-colors"
            aria-label="Actualizar"
          >
            <RefreshCw size={12} className={isRefreshing ? 'animate-spin' : ''} />
            Actualizar
          </button>
        </div>
      </div>
    </main>
  );
}
