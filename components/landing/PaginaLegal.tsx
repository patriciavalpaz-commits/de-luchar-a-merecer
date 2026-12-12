import type { ReactNode } from 'react';
import Link from 'next/link';
import { Logo } from './Logo';

// Plantilla de las páginas legales del footer (47). Los datos del titular
// (nombre, país, correo) están marcados como pendientes hasta que la dueña los confirme.
export function PaginaLegal({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-[var(--bg)] px-5 py-12 text-[var(--text-primary)] [font-family:var(--font-body)]">
      <div className="mx-auto max-w-2xl">
        <Link href="/" className="inline-flex min-h-12 items-center">
          <Logo />
        </Link>
        <h1 className="mt-8 text-[32px] font-bold leading-tight [font-family:var(--font-display)]">{titulo}</h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">Última actualización: diciembre de 2026</p>
        <div className="mt-8 flex flex-col gap-4 text-[16px] leading-relaxed text-[var(--text-secondary)] [&_h2]:mt-4 [&_h2]:text-[16px] [&_h2]:font-semibold [&_h2]:text-[var(--text-primary)] [&_a]:font-semibold [&_a]:break-words [&_a]:text-[var(--brand-plum)] [&_a]:underline [&_a]:underline-offset-4">
          {children}
        </div>
      </div>
    </main>
  );
}
