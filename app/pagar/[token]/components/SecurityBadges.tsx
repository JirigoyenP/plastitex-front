import { Lock, ShieldCheck, CreditCard } from 'lucide-react';

/**
 * Sellos de confianza del checkout.
 *
 * Afirman solo cosas ciertas: los datos viajan por TLS, la tarjeta la tokeniza
 * Mercado Pago (nunca toca nuestro servidor) y MP es el procesador. Nada de
 * "certificado PCI" ni sellos de terceros que Plastitex no tiene — un sello
 * falso es peor que ninguno el día que alguien lo verifica.
 */
export function SecurityBadges({ className = '' }: { className?: string }) {
  const items = [
    { icon: Lock,        label: 'Conexión cifrada' },
    { icon: ShieldCheck, label: 'Datos protegidos' },
    { icon: CreditCard,  label: 'Procesa Mercado Pago' },
  ];

  return (
    <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 ${className}`}>
      {items.map(({ icon: Icon, label }) => (
        <span key={label} className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-400">
          <Icon size={13} className="text-gray-400" aria-hidden />
          {label}
        </span>
      ))}
    </div>
  );
}

/**
 * Franja compacta para la cabecera del panel: comunica seguridad sin ocupar
 * el espacio vertical que hoy obliga a hacer scroll para llegar a la tarjeta.
 */
export function SecureHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-500/10">
        <Lock size={15} className="text-emerald-600" aria-hidden />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-bold text-emerald-900">{title}</p>
        {subtitle && <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-700">{subtitle}</p>}
      </div>
    </div>
  );
}
