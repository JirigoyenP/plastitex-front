'use client';

import { useState } from 'react';
import {
  Copy, Check, UploadCloud, Loader2, Clock3, CheckCircle2, XCircle, Smartphone,
} from 'lucide-react';
import { submitTransferProof } from '@/lib/api';
import type { PaymentLink } from '@/types';

interface Props {
  link: PaymentLink;
  token: string;
  onSubmitted?: () => void;
}

/**
 * Pago con Plin.
 *
 * Mercado Pago no cobra por Plin — no existe entre sus medios de pago (su API
 * de payment_methods para Perú devuelve tarjetas, Yape, PagoEfectivo y
 * PayCash, nada de Plin). Así que Plin reusa el MISMO flujo que la
 * transferencia bancaria: el cliente plinea al número y sube su captura, y un
 * encargado la aprueba desde el admin. El comprobante viaja por el endpoint de
 * constancias que ya existía; no hay un camino nuevo que mantener.
 */
export default function PlinPanel({ link, token, onSubmitted }: Props) {
  const plin = link.plin_account;
  const [file, setFile] = useState<File | null>(null);
  const [operation, setOperation] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [justSent, setJustSent] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!plin) return null; // desactivado o sin número cargado en el admin

  const status = justSent ? 'pending' : link.transfer_proof.status;
  const amount = Number(link.amount_to_pay);

  if (status === 'pending') {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-center">
        <Clock3 className="mx-auto mb-2 text-amber-500" size={28} />
        <p className="text-sm font-bold text-amber-800">Comprobante en revisión</p>
        <p className="mt-1 text-xs leading-relaxed text-amber-700">
          Recibimos tu captura y estamos verificando el pago. Apenas lo confirmemos, tu pedido
          queda confirmado. Esta página se actualiza sola.
        </p>
      </div>
    );
  }

  if (status === 'approved') {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-center">
        <CheckCircle2 className="mx-auto mb-2 text-emerald-500" size={28} />
        <p className="text-sm font-bold text-emerald-800">Pago confirmado</p>
        <p className="mt-1 text-xs text-emerald-700">Tu pedido fue confirmado. ¡Gracias!</p>
      </div>
    );
  }

  const wasRejected = status === 'rejected';

  const copyPhone = async () => {
    try {
      await navigator.clipboard.writeText(plin.phone);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch { /* noop */ }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { setError('Sube la captura de tu Plin.'); return; }
    setSubmitting(true);
    setError('');
    try {
      await submitTransferProof(token, {
        voucher: file,
        operation_number: operation.trim() || undefined,
      });
      setJustSent(true);
      onSubmitted?.();
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      {wasRejected && (
        <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3">
          <XCircle size={16} className="mt-0.5 shrink-0 text-rose-500" />
          <div>
            <p className="text-xs font-bold text-rose-800">Tu comprobante anterior fue rechazado</p>
            {link.transfer_proof.admin_notes && (
              <p className="mt-0.5 text-xs text-rose-700">{link.transfer_proof.admin_notes}</p>
            )}
            <p className="mt-0.5 text-xs text-rose-700">Puedes enviar uno nuevo abajo.</p>
          </div>
        </div>
      )}

      <div className="rounded-xl bg-[#00A9E0] px-4 py-3 text-center text-white">
        <p className="text-[11px] uppercase tracking-wide text-white/80">Plinea el monto exacto</p>
        <p className="text-2xl font-extrabold">
          S/ {amount.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </p>
      </div>

      {/* Número Plin */}
      <div className="rounded-xl border border-gray-200 p-4">
        <div className="mb-1 flex items-center gap-2">
          <Smartphone size={15} className="text-[#00A9E0]" />
          <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Número Plin</p>
        </div>
        <div className="flex items-center justify-between gap-3 py-2">
          <div className="min-w-0">
            <p className="text-lg font-black text-gray-900">{plin.phone}</p>
            {plin.holder && <p className="truncate text-xs text-gray-500">{plin.holder}</p>}
          </div>
          <button
            type="button"
            onClick={copyPhone}
            aria-label="Copiar número Plin"
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-gray-200 px-2.5 py-1.5 text-xs font-semibold text-gray-600 transition-colors hover:bg-gray-50"
          >
            {copied ? <Check size={13} className="text-emerald-600" /> : <Copy size={13} />}
            {copied ? 'Copiado' : 'Copiar'}
          </button>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Verifica que el titular coincida antes de enviar el dinero.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <p className="text-xs text-gray-500">{plin.instructions}</p>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-600">
            N° de operación (opcional)
          </label>
          <input
            type="text"
            value={operation}
            onChange={(e) => setOperation(e.target.value)}
            placeholder="Ej: 000123456"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-[#00A9E0] focus:ring-1 focus:ring-[#00A9E0]"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-600">Captura del Plin *</label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 px-3 py-3 text-sm text-gray-500 transition-colors hover:border-[#00A9E0] hover:bg-sky-50/50">
            <UploadCloud size={18} className="shrink-0 text-[#00A9E0]" />
            <span className="truncate">{file ? file.name : 'Subir captura del Plin'}</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(''); }}
              className="hidden"
            />
          </label>
        </div>

        {error && <p className="text-xs font-semibold text-rose-600">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00A9E0] px-4 py-3 text-sm font-bold text-white shadow-md transition-all hover:bg-[#0090bf] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? <Loader2 size={16} className="animate-spin" /> : <UploadCloud size={16} />}
          {submitting ? 'Enviando…' : 'Enviar comprobante'}
        </button>
      </form>
    </div>
  );
}

function apiError(err: unknown): string {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const anyErr = err as any;
  return (
    anyErr?.response?.data?.error ||
    anyErr?.response?.data?.voucher?.[0] ||
    'No se pudo enviar el comprobante. Inténtalo de nuevo.'
  );
}
