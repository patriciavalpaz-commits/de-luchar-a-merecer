'use client';

import { useEffect, useRef, useState } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';
import { Lavanda } from '@/components/app/onboarding/Lavanda';
import { META_DIARIA, frasePorNivel } from './contenido';

const RADIO = 84;
const CIRC = 2 * Math.PI * RADIO;
const EASE = [0.16, 1, 0.3, 1] as const;

/** Número héroe que cuenta hasta su valor (nunca aparece estático). */
function Conteo({ valor }: { valor: number }) {
  const reduce = useReducedMotion();
  const [mostrado, setMostrado] = useState(reduce ? valor : 0);
  // Punto de partida del conteo: el último número que se vio en pantalla.
  const desde = useRef(reduce ? valor : 0);
  useEffect(() => {
    const control = animate(desde.current, valor, {
      duration: reduce ? 0 : 0.5,
      ease: EASE,
      onUpdate: (v) => {
        desde.current = v;
        setMostrado(Math.round(v));
      },
    });
    return () => control.stop();
  }, [valor, reduce]);
  return <>{mostrado}</>;
}

/** El medidor: anillo hundido que se llena en ámbar; lleno, florece la lavanda. */
export function Anillo({ logros }: { logros: number }) {
  const reduce = useReducedMotion();
  const avance = Math.min(logros / META_DIARIA, 1);
  const lleno = logros >= META_DIARIA;

  return (
    <div className="relative mx-auto flex size-[9rem] items-center justify-center">
      <svg viewBox="0 0 200 200" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
        <defs>
          <linearGradient id="medidor-relleno" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="color-mix(in oklab, var(--accent) 70%, var(--sunset))" />
            <stop offset="100%" stopColor="var(--accent)" />
          </linearGradient>
        </defs>
        {/* Riel hundido */}
        <circle cx="100" cy="100" r={RADIO} fill="none" stroke="var(--surface-2)" strokeWidth="16" />
        <circle
          cx="100"
          cy="100"
          r={RADIO + 8}
          fill="none"
          stroke="var(--sand-deep)"
          strokeWidth="1"
          opacity="0.6"
        />
        <motion.circle
          cx="100"
          cy="100"
          r={RADIO}
          fill="none"
          stroke="url(#medidor-relleno)"
          strokeWidth="16"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={reduce ? false : { strokeDashoffset: CIRC }}
          animate={{ strokeDashoffset: CIRC * (1 - avance) }}
          transition={{ duration: reduce ? 0 : 0.7, ease: EASE }}
          style={{ opacity: logros > 0 ? 1 : 0 }}
        />
      </svg>

      {/* Centro elevado */}
      <div className="tarjeta-3d relative flex size-[6.5rem] flex-col items-center justify-center rounded-full! text-center">
        {lleno ? (
          <>
            <Lavanda className="h-12 w-4" crece key="lleno" />
            <p className="mt-1 font-[family-name:var(--font-script)] text-[1.75rem] leading-none text-[var(--brand-plum)]">
              Merecer
            </p>
          </>
        ) : (
          <>
            <p className="font-[family-name:var(--font-display)] text-[2.5rem] leading-none font-bold text-[var(--brand-plum)] tabular-nums">
              <Conteo valor={logros} />
              <span className="text-[1.25rem] text-[var(--text-tertiary)]">/{META_DIARIA}</span>
            </p>
            <p className="mt-1 text-[0.8125rem] font-semibold text-[var(--text-secondary)]">de hoy</p>
          </>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {logros} de {META_DIARIA} logros hoy. {frasePorNivel(logros)}.
      </p>
    </div>
  );
}
