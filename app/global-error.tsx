'use client';

import { useEffect } from 'react';
import './globals.css';
import { reportarError } from '@/lib/errores';

// Último recurso: si falla hasta el marco de la página, se muestra esto (sin depender de nada más).
export default function ErrorGlobal({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    reportarError('pagina', error);
  }, [error]);

  return (
    <html lang="es">
      <body className="app-fondo flex min-h-dvh items-center justify-center px-4">
        <main className="tarjeta-3d w-full max-w-md p-6 text-center">
          <h1 className="text-[1.5rem] leading-tight font-bold text-[var(--text-primary)]">
            Algo se <span className="text-[var(--brand-plum)]">trabó</span>
          </h1>
          <p className="mt-2 text-[1rem] leading-relaxed text-[var(--text-secondary)]">
            No fue nada que hicieras. Tu avance está guardado.
          </p>
          <button type="button" className="btn-3d mt-4 w-full" onClick={() => reset()}>
            Intentar de nuevo
          </button>
        </main>
      </body>
    </html>
  );
}
