'use client';

import dynamic from 'next/dynamic';

// La bienvenida lee el avance guardado en el celular, así que se dibuja solo en el navegador.
const Onboarding = dynamic(() => import('./Onboarding').then((m) => m.Onboarding), {
  ssr: false,
  loading: () => <main className="app-fondo min-h-dvh" aria-busy="true" />,
});

export function OnboardingCliente() {
  return <Onboarding />;
}
