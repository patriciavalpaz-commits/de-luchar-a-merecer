'use client';

import dynamic from 'next/dynamic';
import type { Usuario } from './nube';

// El refugio lee el avance guardado en el celular (y lo sincroniza con su cuenta), así que se dibuja solo en el navegador.
// Mientras carga se ve un esqueleto con la forma de "Hoy" (nunca un spinner).
export function Esqueleto() {
  return (
    <main className="app-fondo min-h-dvh px-4 pt-6" aria-busy="true" aria-label="Abriendo tu refugio">
      <div className="mx-auto max-w-md animate-pulse motion-reduce:animate-none">
        <div className="flex items-center gap-3">
          <div className="size-14 rounded-full bg-[var(--surface-2)]" />
          <div className="flex-1">
            <div className="h-3 w-40 rounded-full bg-[var(--surface-2)]" />
            <div className="mt-2 h-6 w-32 rounded-full bg-[var(--surface-2)]" />
          </div>
        </div>
        <div className="mt-4 h-48 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
        <div className="mt-6 grid grid-cols-4 gap-2">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
          ))}
        </div>
        <div className="mt-6 h-16 rounded-[var(--radius-card)] bg-[var(--surface-2)]" />
      </div>
    </main>
  );
}

const Refugio = dynamic(() => import('./Refugio').then((m) => m.Refugio), {
  ssr: false,
  loading: () => <Esqueleto />,
});

export function RefugioCliente({ usuario }: { usuario: Usuario }) {
  return <Refugio usuario={usuario} />;
}
