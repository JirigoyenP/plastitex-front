'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2, Copy, Check, MessageCircle, Home, Package, Truck, Store, Mail,
} from 'lucide-react';
import { WHATSAPP } from '@/lib/config';
import type { PaymentLink } from '@/types';

interface Props {
  link: PaymentLink;
  /** Id del pago en Mercado Pago. Es el comprobante real del cliente. */
  operationCode?: string;
  /** UUID para seguir el pedido en /pedidos/<token>. */
  trackingToken?: string;
  /**
   * Cuenta regresiva al inicio. Se apaga cuando el cliente ENTRA por su cuenta a
   * un link ya pagado: vino a ver su comprobante, echarlo sería absurdo. Solo se
   * usa justo después de pagar, cuando el flujo natural es volver a la tienda.
   */
  autoRedirect?: boolean;
  redirectSeconds?: number;
}

/**
 * Pantalla final de un pago aprobado.
 *
 * El eje NO es un correo, es el CÓDIGO DE OPERACIÓN en pantalla y copiable.
 * Es lo único que le queda al cliente si cierra la pestaña, y con él reclama
 * ante Mercado Pago o ante nosotros aunque todo lo demás falle. Prometer un
 * correo que quizá no llegue (SES en sandbox; y Mercado Pago no garantiza
 * comprobante al pagador vía Checkout API) sería repetir el error de prometer
 * de más.
 *
 * La redirección automática es cancelable a propósito: arrastrar al cliente al
 * inicio mientras copia su código o saca captura es hostil.
 */
export default function PaymentSuccess({
  link, operationCode, trackingToken, autoRedirect = true, redirectSeconds = 30,
}: Props) {
  const router = useRouter();
  const [restan, setRestan] = useState(redirectSeconds);
  const [cancelado, setCancelado] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const cancelRef = useRef(false);

  const codigo = operationCode?.trim() || '';
  const seguimiento = trackingToken?.trim() || link.tracking_token || '';

  useEffect(() => {
    if (!autoRedirect || cancelado) return;
    if (restan <= 0) { router.push('/'); return; }
    const t = setTimeout(() => { if (!cancelRef.current) setRestan((s) => s - 1); }, 1000);
    return () => clearTimeout(t);
  }, [restan, cancelado, autoRedirect, router]);

  const cancelar = () => { cancelRef.current = true; setCancelado(true); };

  const copiarCodigo = async () => {
    if (!codigo) return;
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch { /* sin portapapeles: el código igual está a la vista */ }
  };

  const abrirWhatsApp = () => {
    cancelar(); // no arrastrar al inicio mientras escribe
    const texto = codigo
      ? `Hola, tengo una consulta sobre mi pedido #${link.order_id} (operación ${codigo}).`
      : `Hola, tengo una consulta sobre mi pedido #${link.order_id}.`;
    window.open(WHATSAPP.link(texto), '_blank');
  };

  const irASeguimiento = () => {
    cancelar();
    router.push(`/pedidos/${seguimiento}`);
  };

  const esRecojo = link.delivery_type?.toLowerCase().includes('recojo');

  return (
    <div className="space-y-4">
      {/* ── Confirmación ── */}
      <div className="rounded-2xl border border-emerald-200 bg-gradient-to-b from-emerald-50 to-white p-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10">
          <CheckCircle2 className="text-emerald-500" size={32} strokeWidth={2.2} />
        </div>
        <h2 className="text-lg font-extrabold text-emerald-900">¡Pago confirmado!</h2>
        <p className="mt-1 text-xs text-emerald-700">
          Pedido <strong>#{link.order_id}</strong> · {money(link.amount_to_pay)}
        </p>
      </div>

      {/* ── Código de operación: el comprobante real ── */}
      {codigo && (
        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-gray-50/60 p-4">
          <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wide text-gray-500">
            Tu código de operación
          </p>
          <div className="flex items-center justify-between gap-3">
            <p className="min-w-0 truncate font-mono text-lg font-black text-gray-900">{codigo}</p>
            <button
              onClick={copiarCodigo}
              aria-label="Copiar código de operación"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-50"
            >
              {copiado ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
              {copiado ? 'Copiado' : 'Copiar'}
            </button>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-gray-500">
            Guárdalo. Es el respaldo de tu pago ante Mercado Pago y ante nosotros.
          </p>
        </div>
      )}

      {/* ── Seguir el pedido: la acción principal ── */}
      {seguimiento && (
        <button
          onClick={irASeguimiento}
          className="flex w-full items-center gap-3 rounded-xl bg-brand-navy p-4 text-left text-white shadow-md transition-all hover:scale-[1.01] active:scale-[0.99]"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
            {esRecojo ? <Store size={19} /> : <Truck size={19} />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold">Seguir mi pedido</p>
            <p className="text-xs text-white/75">
              {esRecojo ? 'Mira cuándo está listo para recojo' : 'Mira el avance hasta la entrega'}
            </p>
          </div>
        </button>
      )}

      {/* ── Resumen ── */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <p className="mb-3 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-gray-500">
          <Package size={13} /> Resumen de tu compra
        </p>
        <ul className="space-y-2">
          {link.items.map((item, i) => (
            <li key={i} className="flex items-start justify-between gap-3 text-xs">
              <span className="min-w-0 text-gray-700">
                {item.product}
                <span className="text-gray-400"> ×{item.quantity}</span>
              </span>
              <span className="shrink-0 font-semibold text-gray-900">{money(item.subtotal)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3">
          <span className="text-xs font-bold text-gray-600">Pagado</span>
          <span className="text-base font-extrabold text-emerald-600">{money(link.amount_to_pay)}</span>
        </div>
      </div>

      {/* ── Contacto. Se muestra el correo del pedido SIN prometer que llegará
             algo: es el dato con el que nos comunicaremos, y verlo le permite
             al cliente avisarnos si está mal. ── */}
      {link.customer_email && (
        <div className="flex items-start gap-2.5 rounded-xl border border-gray-200 bg-gray-50/60 p-3">
          <Mail size={15} className="mt-0.5 shrink-0 text-gray-400" />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold text-gray-600">Te contactaremos a</p>
            <p className="truncate text-xs font-bold text-gray-900">{link.customer_email}</p>
            <p className="mt-0.5 text-[11px] text-gray-500">
              ¿No es tu correo? Escríbenos por WhatsApp y lo corregimos.
            </p>
          </div>
        </div>
      )}

      {/* ── Consultas ── */}
      <button
        onClick={abrirWhatsApp}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-[#1db954] active:scale-[0.99]"
      >
        <MessageCircle size={16} />
        ¿Dudas sobre tu pedido? Escríbenos
      </button>

      {/* ── Redirección ── */}
      <div className="flex flex-col items-center gap-2 pt-1">
        <button
          onClick={() => router.push('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 transition-colors hover:text-gray-700"
        >
          <Home size={13} /> Volver a la tienda
        </button>
        {autoRedirect && !cancelado ? (
          <p className="text-[11px] text-gray-400">
            Te llevamos al inicio en {restan}s ·{' '}
            <button onClick={cancelar} className="font-semibold text-gray-500 underline hover:text-gray-700">
              quedarme aquí
            </button>
          </p>
        ) : autoRedirect ? (
          <p className="text-[11px] text-gray-300">Puedes cerrar esta página cuando quieras.</p>
        ) : null}
      </div>
    </div>
  );
}

function money(value: string | number): string {
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return `S/ ${n.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
