import type { Metadata, Viewport } from 'next';
import { MedidorCliente } from '@/components/medidor/MedidorCliente';
import { COLOR_FONDO } from '@/components/medidor/tokens-meta';

export const metadata: Metadata = {
  title: 'Mi Medidor de Merecer',
  description: 'Tu app de bolsillo para marcar cada día lo que lograste por ti. Un bono de De Luchar a Merecer.',
  robots: { index: false },
  manifest: '/medidor/manifest.webmanifest',
  appleWebApp: { capable: true, title: 'Mi Medidor', statusBarStyle: 'default' },
  icons: {
    icon: [{ url: '/medidor/icono-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/medidor/icono-apple.png', sizes: '180x180' }],
  },
};

export const viewport: Viewport = {
  themeColor: COLOR_FONDO,
  viewportFit: 'cover',
};

export default function MedidorPage() {
  return <MedidorCliente />;
}
