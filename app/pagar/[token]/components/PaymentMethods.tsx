'use client';

import { useState } from 'react';
import {
  MessageCircle, CreditCard, Landmark, Smartphone, ChevronLeft, ChevronRight,
} from 'lucide-react';
import { WHATSAPP } from '@/lib/config';
import type { PaymentLink } from '@/types';
import BankTransferPanel from './BankTransferPanel';
import CardPaymentPanel from './CardPaymentPanel';
import YapePanel from './YapePanel';
import PlinPanel from './PlinPanel';

interface PaymentMethodsProps {
  link: PaymentLink;
  token: string;
  onSubmitted?: () => void;
}

type MethodId = 'tarjeta' | 'yape' | 'plin' | 'transferencia' | 'whatsapp';

export default function PaymentMethods({ link, token, onSubmitted }: PaymentMethodsProps) {
  const isActive = link.is_active;
  const transferEnabled = isActive && !!link.bank_account;
  const plinEnabled = isActive && !!link.plin_account;

  // Qué métodos de Mercado Pago se pueden ofrecer lo decide el BACKEND
  // (`online_methods`): Yape desaparece solo cuando el monto supera su tope, y
  // la lista llega vacía si MP está desactivado. El frontend no reimplementa
  // esa regla — si lo hiciera, quedaría desincronizada del servidor.
  const online = link.online_methods ?? [];
  const cardEnabled = isActive && online.includes('card');
  const yapeEnabled = isActive && online.includes('yape');

  // Si ya hay un comprobante en juego, abrir el panel de transferencia directo.
  const proofStatus = link.transfer_proof?.status;
  const [selected, setSelected] = useState<MethodId | null>(
    transferEnabled && (proofStatus === 'pending' || proofStatus === 'rejected')
      ? 'transferencia'
      : null,
  );

  const handleWhatsAppPayment = () => {
    const lines = [
      `Hola, quiero realizar el pago de mi pedido #${link.order_id}.`,
      `Cliente: ${link.customer_name}`,
      `Concepto: ${link.link_type} — ${formatPrice(link.amount_to_pay)}`,
      `Link: ${typeof window !== 'undefined' ? window.location.href : ''}`,
    ].join('\n');
    window.open(WHATSAPP.link(lines), '_blank');
  };

  const panels: Partial<Record<MethodId, React.ReactNode>> = {
    tarjeta:       <CardPaymentPanel link={link} token={token} onPaid={onSubmitted} />,
    yape:          <YapePanel link={link} token={token} onPaid={onSubmitted} />,
    plin:          <PlinPanel link={link} token={token} onSubmitted={onSubmitted} />,
    transferencia: <BankTransferPanel link={link} token={token} onSubmitted={onSubmitted} />,
  };

  // ── Vista de un método seleccionado ──
  if (selected && panels[selected]) {
    return (
      <div className="space-y-4">
        <button
          type="button"
          onClick={() => setSelected(null)}
          className="inline-flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-700"
        >
          <ChevronLeft size={14} /> Otros métodos de pago
        </button>
        {panels[selected]}
      </div>
    );
  }

  const methods = [
    {
      id: 'tarjeta' as MethodId,
      label: 'Tarjeta de crédito o débito',
      description: 'Visa, Mastercard, Amex, Diners · Pago inmediato',
      icon: CreditCard,
      enabled: cardEnabled,
      color: 'bg-brand-navy hover:bg-brand-navy/90',
      onClick: () => setSelected('tarjeta'),
    },
    {
      id: 'yape' as MethodId,
      label: 'Yape',
      description: 'Con tu código de aprobación · Pago inmediato',
      icon: Smartphone,
      enabled: yapeEnabled,
      color: 'bg-[#742384] hover:bg-[#5d1c6a]',
      onClick: () => setSelected('yape'),
    },
    {
      id: 'plin' as MethodId,
      label: 'Plin',
      description: 'Plinea y sube tu captura',
      icon: Smartphone,
      enabled: plinEnabled,
      color: 'bg-[#00A9E0] hover:bg-[#0090bf]',
      onClick: () => setSelected('plin'),
    },
    {
      id: 'transferencia' as MethodId,
      label: 'Transferencia bancaria',
      description: 'Sin comisión · Sube tu constancia',
      icon: Landmark,
      enabled: transferEnabled,
      color: 'bg-gray-700 hover:bg-gray-800',
      onClick: () => setSelected('transferencia'),
    },
    {
      id: 'whatsapp' as MethodId,
      label: 'Pagar por WhatsApp',
      description: 'Coordina tu pago con un asesor',
      icon: MessageCircle,
      enabled: isActive,
      color: 'bg-[#25D366] hover:bg-[#1db954]',
      onClick: handleWhatsAppPayment,
    },
  ].filter((m) => m.enabled);
  // Se ocultan los métodos no disponibles en vez de mostrarlos grises: un botón
  // muerto solo genera dudas ("¿por qué no puedo pagar con esto?").

  return (
    <div className="space-y-3">
      <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Métodos de pago</p>

      {methods.map((method) => {
        const Icon = method.icon;
        return (
          <button
            key={method.id}
            onClick={method.onClick}
            className={`flex w-full items-center gap-3 rounded-xl border border-transparent p-4 text-left text-white shadow-md transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] ${method.color}`}
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white/20">
              <Icon size={20} className="text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-white">{method.label}</p>
              <p className="text-xs text-white/80">{method.description}</p>
            </div>
            <ChevronRight size={18} className="shrink-0 text-white/80" />
          </button>
        );
      })}

      {methods.length === 0 && (
        <p className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-center text-xs text-gray-500">
          No hay métodos de pago disponibles en este momento. Contacta a tu asesor.
        </p>
      )}
    </div>
  );
}

function formatPrice(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return `S/ ${num.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
