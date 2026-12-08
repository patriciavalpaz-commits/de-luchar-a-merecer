'use client';

import dynamic from 'next/dynamic';
import { useEffect } from 'react';

// El medidor lee los logros guardados en el celular, así que se dibuja solo en el navegador.
// Mientras carga se ve un esqueleto con la forma de la pantalla (nunca un spinner).
function Esqueleto() {
  return (
    <main className="app-fondo min-h-dvh px-4 pt-6" aria-busy="true" aria-label="Cargando tu medidor">
      <div className="mx-auto max-w-md animate-pulse motion-reduce:animate-none">
        <div className="h-3 w-40 rounded-full bg-[var(--surface-2)]" />
        <div className="mt-3 h-8 w-56 rounded-full bg-[var(--surface-2)]" />
        <div className="mt-6 h-24 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        <div className="mx-auto mt-8 size-[9rem] rounded-full bg-[var(--surface-2)]" />
        <div className="mt-8 flex flex-col gap-3">
          <div className="h-14 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
          <div className="h-14 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
          <div className="h-14 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        </div>
      </div>
    </main>
  );
}

const Medidor = dynamic(() => import('./Medidor').then((m) => m.Medidor), {
  ssr: false,
  loading: () => <Esqueleto />,
});

export function MedidorCliente() {
  // Guardado para usarla sin internet (solo en producción, para no estorbar al desarrollar).
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker.register('/sw-medidor.js', { scope: '/medidor' }).catch(() => {
      // Sin modo sin conexión la app sigue funcionando con internet.
    });
  }, []);
  return <Medidor />;
}
