'use client';

import dynamic from 'next/dynamic';

/* Esqueleto con la forma real del paywall (titular, beneficios, línea de tiempo, 2 planes):
   la espera se siente más corta y nada salta al cargar. */
function Esqueleto() {
  const bloque = 'animate-pulse rounded-[1.25rem] bg-[var(--surface-2)]';
  return (
    <main className="app-fondo min-h-dvh" aria-busy="true" aria-label="Cargando tu plan">
      <div className="mx-auto flex w-full max-w-[27.5rem] flex-col gap-3 px-5 pt-16">
        <span className={`${bloque} h-16 w-4/5`} />
        <span className={`${bloque} h-10 w-full`} />
        <span className={`${bloque} h-16 w-full`} />
        <span className={`${bloque} mt-2 h-48 w-full`} />
        <span className={`${bloque} mt-4 h-20 w-full`} />
        <span className={`${bloque} h-20 w-full`} />
      </div>
    </main>
  );
}

// Usa las respuestas guardadas en el celular, así que se dibuja solo en el navegador.
const Paywall = dynamic(() => import('./Paywall').then((m) => m.Paywall), {
  ssr: false,
  loading: Esqueleto,
});

export function PaywallCliente() {
  return <Paywall />;
}
