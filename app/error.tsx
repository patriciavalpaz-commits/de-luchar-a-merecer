'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Home, RotateCcw } from 'lucide-react';
import { PaginaAviso } from '@/components/aviso/PaginaAviso';
import { reportarError } from '@/lib/errores';

// Cualquier fallo dentro de la web cae aquí: la clienta ve un aviso amable, no una pantalla en blanco.
export default function ErrorDePagina({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [reintentando, setReintentando] = useState(false);

  useEffect(() => {
    console.error('Fallo de página', error.digest ?? error.message);
    reportarError('pagina', error.digest ? `${error.message} (ref. ${error.digest})` : error);
  }, [error]);

  return (
    <PaginaAviso
      titulo="Algo se"
      acento="trabó"
      cuerpo="No fue nada que hicieras. Tu avance está guardado. Prueba otra vez en un momento."
      principal={
        <button
          type="button"
          className="btn-3d w-full"
          aria-disabled={reintentando}
          onClick={() => {
            if (reintentando) return;
            setReintentando(true);
            reset();
            setTimeout(() => setReintentando(false), 1500);
          }}
        >
          <RotateCcw className="size-5" aria-hidden="true" />
          {reintentando ? 'Intentando…' : 'Intentar de nuevo'}
        </button>
      }
      secundaria={
        <Link href="/" className="btn-suave">
          <Home className="size-4" aria-hidden="true" />
          Ir al inicio
        </Link>
      }
    />
  );
}
