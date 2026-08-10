'use client';

import type { ReactNode } from 'react';
import { trackInteraction } from '@/lib/tracking';

/**
 * Enlace a WhatsApp que registra el clic (analítica propia + píxel de Meta + GA).
 * Sirve para usar dentro de Server Components (Footer, etc.), que no pueden llevar
 * un onClick directo. La navegación es normal; el tracking es best-effort.
 */
export default function TrackedWhatsAppLink({
  href,
  location,
  className,
  children,
  ariaLabel,
}: {
  href: string;
  location: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      onClick={() => trackInteraction('whatsapp_click', { location })}
      className={className}
    >
      {children}
    </a>
  );
}
