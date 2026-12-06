import type { Metadata } from 'next';
import { PaywallCliente } from '@/components/app/paywall/PaywallCliente';

export const metadata: Metadata = {
  title: 'Tu refugio — De Luchar a Merecer',
  robots: { index: false },
};

export default function PlanPage() {
  return <PaywallCliente />;
}
