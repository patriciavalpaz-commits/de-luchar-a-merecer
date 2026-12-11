import type { Metadata } from 'next';
import { RefugioCliente } from '@/components/app/refugio/RefugioCliente';

export const metadata: Metadata = {
  title: 'Mi Refugio — De Luchar a Merecer',
  robots: { index: false },
};

export default function RefugioPage() {
  return <RefugioCliente />;
}
