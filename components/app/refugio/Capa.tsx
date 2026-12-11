'use client';

// Capa a pantalla completa (paso, soltar la carga, celebración): foco atrapado, Esc cierra,
// el fondo no se desplaza y el foco vuelve a donde estaba al cerrar.

import { useEffect, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';

const EASE = [0.16, 1, 0.3, 1] as const;

export function Capa({
  abierta,
  onCerrar,
  titulo,
  tituloVisible = true,
  izquierda,
  children,
  pie,
}: {
  abierta: boolean;
  onCerrar: () => void;
  titulo: string;
  /** false: el título queda solo para lectores de pantalla (la vista ya lo dice). */
  tituloVisible?: boolean;
  /** Acción a la izquierda de la X (p. ej. volver), en la misma fila. */
  izquierda?: ReactNode;
  children: ReactNode;
  pie?: ReactNode;
}) {
  const reduce = useReducedMotion();
  const caja = useRef<HTMLDivElement>(null);
  const cerrarRef = useRef(onCerrar);
  useEffect(() => {
    cerrarRef.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    if (!abierta) return;
    const antes = document.activeElement as HTMLElement | null;
    // html y body: si el html tiene overflow propio, bloquear solo el body deja la página de atrás desplazable.
    const overflow = document.body.style.overflow;
    const overflowHtml = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    const barra = document.documentElement.style.scrollbarWidth;
    document.documentElement.style.scrollbarWidth = 'none';
    const t = window.setTimeout(() => {
      const primero = caja.current?.querySelector<HTMLElement>('[data-foco-inicial]') ?? caja.current;
      primero?.focus();
    }, 60);
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') cerrarRef.current();
      if (e.key !== 'Tab' || !caja.current) return;
      const f = caja.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], textarea, input');
      if (f.length === 0) return;
      const a = f[0];
      const z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    };
    window.addEventListener('keydown', tecla);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', tecla);
      document.body.style.overflow = overflow;
      document.documentElement.style.overflow = overflowHtml;
      document.documentElement.style.scrollbarWidth = barra;
      antes?.focus?.();
    };
  }, [abierta]);

  return (
    <AnimatePresence>
      {abierta && (
        <motion.div
          ref={caja}
          role="dialog"
          aria-modal="true"
          aria-label={titulo}
          tabIndex={-1}
          className="app-fondo fixed inset-0 z-50 flex flex-col outline-none"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <div className="mx-auto flex w-full max-w-md items-center justify-between px-4 pt-4">
            <p className={tituloVisible && !izquierda ? 'text-[0.8125rem] font-bold tracking-[0.14em] text-[var(--text-tertiary)] uppercase' : 'sr-only'}>{titulo}</p>
            {izquierda}
            <button
              type="button"
              onClick={onCerrar}
              aria-label="Cerrar"
              className="ml-auto flex size-12 items-center justify-center rounded-full text-[var(--text-secondary)] transition-transform duration-100 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
            >
              <X className="size-6" aria-hidden="true" />
            </button>
          </div>
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col overflow-y-auto px-4 pb-6">{children}</div>
          {pie && (
            <div className="mx-auto w-full max-w-md border-t border-[var(--border-sand)] bg-[color-mix(in_oklab,var(--surface)_92%,transparent)] px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md">
              {pie}
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
