'use client';

// "Suelta la carga en 60 segundos": 6 respiraciones (4 s inhala · 6 s exhala) con Lía.
// Es la salida para los días en que no hay ni 3 minutos: también cuenta como flor.

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Play } from 'lucide-react';
import { Capa } from './Capa';

const CICLOS = 6;
const SEG_CICLO = 10;

function Respiracion({ onTerminar, onCerrar }: { onTerminar: () => void; onCerrar: () => void }) {
  const [empezo, setEmpezo] = useState(false);
  const [seg, setSeg] = useState(0);
  const total = CICLOS * SEG_CICLO;
  const termino = seg >= total;

  useEffect(() => {
    if (!empezo || termino) return;
    const t = window.setInterval(() => setSeg((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [empezo, termino]);

  useEffect(() => {
    if (termino) onTerminar();
  }, [termino, onTerminar]);

  const enCiclo = seg % SEG_CICLO;
  const ciclo = Math.min(Math.floor(seg / SEG_CICLO) + 1, CICLOS);
  const fase = termino ? 'Ya soltaste un poco' : !empezo ? 'Cuando quieras' : enCiclo < 4 ? 'Inhala…' : 'Suelta…';

  return (
    <div className="flex flex-col pt-2">
      <h1 className="font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]">
        Suelta la carga
      </h1>
      <p className="mt-2 text-[1rem] leading-relaxed text-[var(--text-secondary)]">
        No tienes que hacer nada más. Inhala en 4 y suelta el aire en 6, conmigo.
      </p>

      <div className="relative mx-auto mt-8 flex size-[16.25rem] items-center justify-center">
        <div
          className={`absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_40%,color-mix(in_oklab,var(--sunset)_70%,var(--surface)),color-mix(in_oklab,var(--lav)_35%,var(--surface)))] shadow-[var(--elev-2)] ${
            empezo && !termino ? 'respira-circulo' : ''
          }`}
          style={{ transform: empezo ? undefined : 'scale(0.86)' }}
          aria-hidden="true"
        />
        {empezo && (
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="48.5" fill="none" stroke="var(--border-sand)" strokeWidth="1.5" />
            <circle
              cx="50"
              cy="50"
              r="48.5"
              fill="none"
              stroke="var(--accent)"
              strokeWidth="1.5"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={100}
              strokeDashoffset={100 - (Math.min(seg, total) / total) * 100}
              style={{ transition: 'stroke-dashoffset 1s linear' }}
            />
          </svg>
        )}
        <div className="relative size-[9.25rem] overflow-hidden rounded-full border-4 border-[var(--surface)] shadow-[var(--elev-1)]">
          <Image src="/img/lia-respira.webp" alt="Lía respirando con los ojos cerrados" fill sizes="148px" className="object-cover object-[50%_20%]" />
        </div>
      </div>

      <div className="mt-6 text-center" aria-live="polite">
        <p className="font-[family-name:var(--font-display)] text-[1.5rem] font-bold text-[var(--text-primary)]">{fase}</p>
        <p className="mt-1 text-[0.8125rem] font-semibold tabular-nums text-[var(--text-tertiary)]">
          {termino
            ? 'Hoy también cuenta. Tu flor ya está en tu muro.'
            : empezo
              ? `Respiración ${ciclo} de ${CICLOS} · quedan ${total - seg} s`
              : '6 respiraciones · 60 segundos'}
        </p>
      </div>

      <div className="mt-8">
        {!empezo && (
          <button type="button" className="btn-3d" onClick={() => setEmpezo(true)} data-foco-inicial>
            <span className="play" aria-hidden="true">
              <Play className="size-3.5 fill-current" />
            </span>
            Empezar a respirar
          </button>
        )}
        {termino ? (
          <button type="button" className="btn-3d" onClick={onCerrar}>
            Volver a mi refugio
          </button>
        ) : (
          empezo && (
            <button type="button" className="btn-suave" onClick={onCerrar}>
              Terminar antes
            </button>
          )
        )}
      </div>
    </div>
  );
}

export function Suelta({ abierta, onCerrar, onTerminar }: { abierta: boolean; onCerrar: () => void; onTerminar: () => void }) {
  return (
    <Capa abierta={abierta} onCerrar={onCerrar} titulo="60 segundos para ti">
      {abierta && <Respiracion onTerminar={onTerminar} onCerrar={onCerrar} />}
    </Capa>
  );
}
