import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Checkout | Plastitex',
  description: 'Finaliza tu compra de artículos publicitarios y merchandising personalizado',
  // Página privada de compra: no debe indexarse.
  robots: { index: false, follow: false },
};

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}