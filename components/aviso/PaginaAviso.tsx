// Pantalla amable para cuando algo no está donde debería (página inexistente o un fallo).
// Nunca un error técnico en blanco: qué pasó + que su avance está a salvo + qué puede hacer.

import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import { Mail } from 'lucide-react';

export const CORREO_AYUDA = 'delucharamerecer@gmail.com';

export function PaginaAviso({
  titulo,
  acento,
  cuerpo,
  principal,
  secundaria,
}: {
  titulo: string;
  acento: string;
  cuerpo: string;
  principal: ReactNode;
  secundaria: ReactNode;
}) {
  return (
    <main className="app-fondo flex min-h-dvh flex-col justify-center px-4 py-12">
      <div className="mx-auto flex w-full max-w-md flex-col">
        <header className="flex flex-col items-center text-center">
          <span
            className="entra relative size-24 overflow-hidden rounded-full border-4 border-[var(--surface)] bg-[var(--lav-soft)] shadow-[var(--elev-2)]"
            style={{ '--i': 0 } as CSSProperties}
          >
            <Image src="/img/lia-ventana.webp" alt="" fill sizes="96px" priority className="object-cover" />
          </span>
          <h1
            className="entra mt-6 font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-balance text-[var(--text-primary)]"
            style={{ '--i': 1 } as CSSProperties}
          >
            {titulo} <span className="text-[var(--brand-plum)]">{acento}</span>
          </h1>
        </header>

        <section className="entra tarjeta-3d mt-6 p-4" style={{ '--i': 2 } as CSSProperties}>
          <p className="text-[1rem] leading-relaxed text-[var(--text-primary)]">{cuerpo}</p>
          <div className="mt-4 grid gap-2">
            {principal}
            {secundaria}
          </div>
        </section>

        <p
          className="entra mt-6 text-center text-[0.875rem] leading-relaxed text-[var(--text-secondary)]"
          style={{ '--i': 3 } as CSSProperties}
        >
          <Mail className="mr-1.5 inline size-4 align-[-3px]" aria-hidden="true" />
          ¿Necesitas ayuda? Escríbenos a{' '}
          <a href={`mailto:${CORREO_AYUDA}`} className="font-semibold text-[var(--brand-plum)] underline underline-offset-4">
            {CORREO_AYUDA}
          </a>
        </p>
      </div>
    </main>
  );
}
