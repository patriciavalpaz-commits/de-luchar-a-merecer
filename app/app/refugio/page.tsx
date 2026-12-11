import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { RefugioCliente } from '@/components/app/refugio/RefugioCliente';

export const metadata: Metadata = {
  title: 'Mi Refugio — De Luchar a Merecer',
  robots: { index: false },
};

// Cerrada en producción hasta que existan el inicio de sesión y la puerta de pago
// (si no, cualquiera con el enlace la usaría gratis). Se abre con REFUGIO_ABIERTO=1.
export default function RefugioPage() {
  if (process.env.NODE_ENV === 'production' && process.env.REFUGIO_ABIERTO !== '1') notFound();
  return <RefugioCliente />;
}
