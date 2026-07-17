'use client';

import { Clock3, MessageCircle } from 'lucide-react';
import { WHATSAPP } from '@/lib/config';
import type { PaymentLink } from '@/types';

interface Props {
  link: PaymentLink;
  /** Id del pago en MP: sirve para reclamar aunque aún no esté acreditado. */
  operationCode?: string;
}

/**
 * Pago aceptado por Mercado Pago pero aún no acreditado (`in_process`).
 *
 * Es el estado que más ansiedad genera: al cliente ya le pueden haber retenido
 * la plata y su pedido sigue sin confirmarse. Por eso acá NO hay redirección
 * automática ni cuenta regresiva: se le dice qué pasó, qué falta, y se le deja
 * el WhatsApp a mano. La página se actualiza sola cuando el webhook de MP
 * resuelve el pago (el padre hace polling cada 30s).
 */
export default function PaymentInReview({ link, operationCode }: Props) {
  const consultar = () => {
    window.open(
      WHATSAPP.link(
        `Hola, mi pago del pedido #${link.order_id} quedó en revisión. ¿Me ayudan a confirmarlo?`,
      ),
      '_blank',
    );
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-amber-200 bg-gradient-to-b from-amber-50 to-white p-6 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-amber-500/10">
          <Clock3 className="text-amber-500" size={30} strokeWidth={2.2} />
        </div>
        <h2 className="text-lg font-extrabold text-amber-900">Estamos validando tu pago</h2>
        <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-amber-800">
          Mercado Pago está revisando la operación de tu pedido <strong>#{link.order_id}</strong>.
          Suele tardar unos minutos.
        </p>
      </div>

      {/* Qué pasa ahora: lo que el cliente realmente se pregunta. */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-gray-500">
          ¿Qué pasa ahora?
        </p>
        <ul className="space-y-2 text-xs leading-relaxed text-gray-600">
          <li className="flex gap-2">
            <span className="font-bold text-amber-500">1.</span>
            No necesitas hacer nada ni volver a pagar.
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-amber-500">2.</span>
            Esta página se actualiza sola apenas se acredite el pago.
          </li>
          <li className="flex gap-2">
            <span className="font-bold text-amber-500">3.</span>
            Si se rechaza, no se te cobra nada y podrás intentar con otro medio.
          </li>
        </ul>
      </div>

      {/* El código a la vista: si cierra la pestaña, es lo único con lo que
          puede reclamar mientras el pago sigue en el aire. */}
      {operationCode && (
        <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3">
          <p className="text-[11px] font-semibold text-gray-500">Código de operación</p>
          <p className="mt-0.5 font-mono text-sm font-bold text-gray-900">{operationCode}</p>
          <p className="mt-1 text-[11px] text-gray-500">
            Anótalo: con él podemos ubicar tu pago si necesitas escribirnos.
          </p>
        </div>
      )}

      <button
        onClick={consultar}
        className="flex w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-bold text-gray-700 transition-colors hover:bg-gray-50"
      >
        <MessageCircle size={16} className="text-[#25D366]" />
        Consultar por WhatsApp
      </button>
    </div>
  );
}
