import type { Metadata } from 'next';
import { OnboardingCliente } from '@/components/app/onboarding/OnboardingCliente';
import { MedirVista } from '@/components/medir/Medir';

export const metadata: Metadata = {
  title: 'Bienvenida — De Luchar a Merecer',
  robots: { index: false },
};

export default function BienvenidaPage() {
  return (
    <>
      <OnboardingCliente />
      <MedirVista evento="bienvenida_vista" />
    </>
  );
}
