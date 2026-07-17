'use client';

import { useState } from 'react';
import { Loader2, XCircle, Smartphone } from 'lucide-react';
import { getMercadoPagoConfig, payPaymentLink } from '@/lib/api';
import { initMercadoPago } from '@/lib/mercadopago';
import type { PaymentLink } from '@/types';
import PaymentSuccess from './PaymentSuccess';
import PaymentInReview from './PaymentInReview';
import { SecurityBadges } from './SecurityBadges';

interface Props {
  link: PaymentLink;
  token: string;
  onPaid?: () => void;
}

/**
 * Pago con Yape.
 *
 * El Payment Brick NO soporta Yape: hay que pedir teléfono + OTP y generar el
 * token con mp.yape(). Por eso este panel es un formulario propio y no un Brick.
 *
 * El OTP es un código de 6 dígitos que el cliente genera DENTRO de su app de
 * Yape (Menú → "Código de aprobación"); no le llega por SMS. Confundir eso es
 * el motivo #1 de abandono en este flujo, así que la UI lo dice explícito.
 */
export default function YapePanel({ link, token, onPaid }: Props) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState<'approved' | 'in_review' | null>(null);
  const [resultado, setResultado] = useState<{ code?: string; tracking?: string }>({});

  const amount = Number(link.amount_to_pay);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!/^9\d{8}$/.test(phone)) {
      setError('Ingresa tu celular Yape: 9 dígitos empezando en 9.');
      return;
    }
    if (!/^\d{6}$/.test(otp)) {
      setError('El código de aprobación son 6 dígitos.');
      return;
    }

    setBusy(true);
    try {
      const config = await getMercadoPagoConfig();
      if (!config?.enabled) {
        setError('Los pagos con Yape no están disponibles en este momento.');
        return;
      }

      const mp = await initMercadoPago(config);
      // mp.yape() tokeniza contra Mercado Pago: el OTP no toca nuestro servidor.
      const yape = mp.yape({ otp, phoneNumber: phone });
      const yapeToken = await yape.create();

      const res = await payPaymentLink(token, {
        method: 'yape',
        token: yapeToken.id ?? yapeToken,
      });

      setResultado({ code: res.operation_code, tracking: res.tracking_token });
      setDone(res.status === 'approved' ? 'approved' : 'in_review');
      onPaid?.();
    } catch (err) {
      setError(apiError(err));
      // El OTP es de un solo uso: tras un fallo hay que pedir uno nuevo, o el
      // cliente reintenta con un código ya quemado y vuelve a fallar.
      setOtp('');
    } finally {
      setBusy(false);
    }
  };

  if (done === 'approved')
    return <PaymentSuccess link={link} operationCode={resultado.code} trackingToken={resultado.tracking} />;
  if (done === 'in_review')
    return <PaymentInReview link={link} operationCode={resultado.code} />;

  return (
    <form onSubmit={submit} className="space-y-4">
      {/* Monto */}
      <div className="rounded-xl bg-[#742384] px-4 py-3 text-center text-white">
        <p className="text-[11px] uppercase tracking-wide text-white/70">Vas a yapear</p>
        <p className="text-2xl font-extrabold">
          S/ {amount.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>

      {/* Instrucciones: el OTP se saca de la app, no llega por SMS. */}
      <ol className="space-y-1.5 rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-xs text-gray-600">
        <li><b>1.</b> Abre tu app de Yape.</li>
        <li><b>2.</b> Ve al menú (☰) y toca <b>&quot;Código de aprobación&quot;</b>.</li>
        <li><b>3.</b> Copia el código de 6 dígitos y pégalo aquí abajo.</li>
      </ol>

      <div>
        <label className="mb-1 block text-xs font-semibold text-gray-600">
          Celular afiliado a Yape *
        </label>
        <input
          type="tel"
          inputMode="numeric"
          value={phone}
          onChange={(e) => { setPhone(e.target.value.replace(/\D/g, '').slice(0, 9)); setError(''); }}
          placeholder="9XXXXXXXX"
          autoComplete="tel"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#742384] focus:ring-1 focus:ring-[#742384]"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-gray-600">
          Código de aprobación (6 dígitos) *
        </label>
        <input
          type="text"
          inputMode="numeric"
          value={otp}
          onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '').slice(0, 6)); setError(''); }}
          placeholder="000000"
          autoComplete="one-time-code"
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-lg font-bold tracking-[0.4em] outline-none focus:border-[#742384] focus:ring-1 focus:ring-[#742384]"
        />
        <p className="mt-1 text-[11px] text-gray-400">
          El código vence en pocos minutos. Si expira, genera uno nuevo en tu app.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3">
          <XCircle size={16} className="mt-0.5 shrink-0 text-rose-500" />
          <p className="text-xs font-semibold text-rose-800">{error}</p>
        </div>
      )}

      <button
        type="submit"
        disabled={busy}
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#742384] px-4 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-[#5d1c6a] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Smartphone size={16} />}
        {busy ? 'Procesando…' : `Yapear S/ ${amount.toFixed(2)}`}
      </button>

      <SecurityBadges />
    </form>
  );
}

function apiError(err: unknown): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyErr = err as any;
  if (anyErr?.response?.data?.error) return anyErr.response.data.error;
  // Errores del propio SDK al tokenizar (OTP inválido/vencido).
  if (anyErr?.message) return 'No pudimos validar tu código. Genera uno nuevo en tu app de Yape.';
  return 'No pudimos procesar tu pago. Inténtalo de nuevo.';
}
