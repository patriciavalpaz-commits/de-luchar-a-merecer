'use client';

// Celebración al completar un paso: una flor que se abre (no confeti) + la frase del paso.
// Al cerrar una etapa (pasos 7, 14 y 21) Lía lo nombra.

import { Lavanda } from '../onboarding/Lavanda';
import { Capa } from './Capa';
import { ETAPAS, flores, type Datos } from './datos';
import type { Paso } from './pasos';

export function Celebracion({
  paso,
  datos,
  onCerrar,
  onVerMuro,
  onDeshacer,
}: {
  paso: Paso | undefined;
  datos: Datos;
  onCerrar: () => void;
  onVerMuro: () => void;
  onDeshacer: (n: number) => void;
}) {
  const cierraEtapa = paso ? ETAPAS.find((e) => e.hasta === paso.n) : undefined;
  const n = flores(datos);

  return (
    <Capa
      abierta={!!paso}
      onCerrar={onCerrar}
      titulo="Paso hecho"
      pie={
        <div className="flex flex-col gap-2">
          <button type="button" className="btn-3d" onClick={onVerMuro} data-foco-inicial>
            Ver mi muro
          </button>
          <button type="button" className="btn-suave" onClick={onCerrar}>
            Volver a hoy
          </button>
        </div>
      }
    >
      {paso && (
        <div className="flex flex-col items-center pt-8 text-center">
          <div className="relative flex size-48 items-end justify-center rounded-full bg-[radial-gradient(circle_at_50%_60%,color-mix(in_oklab,var(--sunset)_55%,var(--surface)),transparent_70%)]">
            <Lavanda crece className="h-40 w-14" />
            <Lavanda crece retraso={0.25} className="-ml-4 h-32 w-11 -rotate-12" />
            <Lavanda crece retraso={0.45} className="-ml-3 h-28 w-10 rotate-12" />
          </div>
          <h1 className="mt-6 font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]">
            {cierraEtapa ? (
              <>
                Cerraste la etapa <span className="text-[var(--accent)]">{cierraEtapa.nombre}</span>
              </>
            ) : (
              <>
                Lo hiciste. <span className="text-[var(--accent)]">Eso cuenta.</span>
              </>
            )}
          </h1>
          <p className="mt-2 text-[1rem] leading-relaxed text-[var(--text-secondary)]">
            Paso {paso.n} · {paso.titulo}. Tu muro ya tiene {n} {n === 1 ? 'flor' : 'flores'}, y ninguna se marchita.
          </p>
          <figure className="borde-degrade mt-6 w-full rounded-[var(--radius-card)] px-4 py-4">
            <figcaption className="text-[0.8125rem] font-semibold text-[var(--text-tertiary)]">Llévate esta frase</figcaption>
            <blockquote className="mt-1 font-[family-name:var(--font-display)] text-[1.25rem] leading-snug font-bold text-[var(--brand-plum)]">
              «{paso.frase}»
            </blockquote>
          </figure>
          <p className="mt-4 font-[family-name:var(--font-script)] text-[1.875rem] leading-none text-[var(--brand-plum)]">Lía</p>
          <button
            type="button"
            onClick={() => onDeshacer(paso.n)}
            className="mt-4 min-h-11 px-3 text-[0.875rem] text-[var(--text-secondary)]"
          >
            ¿Lo marcaste sin querer?{' '}
            <span className="font-semibold text-[var(--brand-plum)] underline decoration-[var(--border-sand)] underline-offset-4">Deshacer</span>
          </button>
        </div>
      )}
    </Capa>
  );
}
