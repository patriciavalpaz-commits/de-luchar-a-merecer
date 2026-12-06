import type { Metadata } from 'next';
import { OnboardingCliente } from '@/components/app/onboarding/OnboardingCliente';

export const metadata: Metadata = {
  title: 'Bienvenida — De Luchar a Merecer',
  robots: { index: false },
};

export default function BienvenidaPage() {
  return <OnboardingCliente />;
}
