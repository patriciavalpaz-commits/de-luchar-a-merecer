'use client';

// Un paso del camino: lo que cuenta Lía → la micropráctica (con su temporizador) →
// la versión mínima para días difíciles → la frase para llevar.

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Check, Feather, Pause, Play, RotateCcw } from 'lucide-react';
import { Capa } from './Capa';
import { ETAPAS } from './datos';
import type { Apoyo, Paso } from './pasos';

function Temporizador({ minutos }: { minutos: number }) {
  const total = minutos * 60;
  const [seg, setSeg] = useState(0);
  const [corre, setCorre] = useState(false);
  const termino = seg >= total;

  useEffect(() => {
    if (!corre || termino) return;
    const t = window.setInterval(() => setSeg((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [corre, termino]);

  const quedan = Math.max(0, total - seg);
  const mm = Math.floor(quedan / 60);
  const ss = String(quedan % 60).padStart(2, '0');
  const p = Math.min(seg, total) / total;

  return (
    <div className="flex items-center gap-4 rounded-[var(--radius-card)] bg-[var(--surface-2)] p-4 shadow-[inset_0_2px_6px_rgb(var(--tinta-rgb)/0.08)]">
      <div className="relative size-16 shrink-0">
        <svg viewBox="0 0 64 64" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="none" stroke="var(--border-sand)" strokeWidth="4" />
          <circle
            cx="32"
            cy="32"
            r="28"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="4"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray={100}
            strokeDashoffset={100 - p * 100}
            style={{ transition: 'stroke-dashoffset 1s linear' }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[0.8125rem] font-bold tabular-nums text-[var(--text-primary)]">
          {termino ? <Check className="size-5 text-[var(--olive)]" strokeWidth={3} aria-hidden="true" /> : `${mm}:${ss}`}
        </span>
      </div>
      <div className="min-w-0 flex-1" aria-live="polite">
        <p className="text-[1rem] font-bold text-[var(--text-primary)]">
          {termino ? 'Tiempo cumplido' : corre ? 'Tu tiempo corre' : 'Tu alarma'}
        </p>
        <p className="text-[0.8125rem] text-[var(--text-secondary)]">
          {termino ? 'Para aquí, aunque no hayas terminado.' : `${minutos} ${minutos === 1 ? 'minuto' : 'minutos'} · te aviso cuando se acabe`}
        </p>
      </div>
      {!termino ? (
        <button
          type="button"
          onClick={() => setCorre((c) => !c)}
          aria-label={corre ? 'Pausar' : 'Empezar el tiempo'}
          className="gota gota-ambar size-12! transition-transform duration-100 active:scale-[0.94] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)]"
        >
          {corre ? <Pause className="size-5" aria-hidden="true" /> : <Play className="size-5 fill-current" aria-hidden="true" />}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => {
            setSeg(0);
            setCorre(false);
          }}
          aria-label="Volver a empezar el tiempo"
          className="gota size-12! transition-transform duration-100 active:scale-[0.94]"
        >
          <RotateCcw className="size-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function Plegable({ texto, lineas, clase, mas }: { texto: string; lineas: 3 | 4; clase: string; mas: string }) {
  const [abierta, setAbierta] = useState(false);
  return (
    <>
      <p className={`${clase} ${abierta ? '' : lineas === 4 ? 'line-clamp-4' : 'line-clamp-3'}`}>{texto}</p>
      {!abierta && (
        <button
          type="button"
          onClick={() => setAbierta(true)}
          className="mt-1 min-h-11 text-[0.875rem] font-semibold text-[var(--brand-plum)] underline decoration-[var(--border-sand)] underline-offset-4"
        >
          {mas}
        </button>
      )}
    </>
  );
}

function ApoyoBloque({ a }: { a: Apoyo }) {
  if (a.tipo === 'cita') {
    return (
      <blockquote className="border-l-2 border-[var(--lav)] pl-4 font-[family-name:var(--font-display)] text-[1.0625rem] leading-snug font-semibold text-[var(--brand-plum)]">
        {a.texto}
      </blockquote>
    );
  }
  const items = a.items ?? [];
  return (
    <div
      className={`rounded-[var(--radius-card)] p-4 ${
        a.tipo === 'caja'
          ? 'bg-[var(--lav-soft)]'
          : 'bg-[var(--surface-2)] shadow-[inset_0_2px_6px_rgb(var(--tinta-rgb)/0.08)]'
      }`}
    >
      {a.titulo && <h3 className="text-[0.9375rem] font-bold text-[var(--text-primary)]">{a.titulo}</h3>}
      {a.tipo === 'texto' ? (
        items.map((t, i) => (
          <p key={i} className="mt-2 text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]">
            {t}
          </p>
        ))
      ) : a.tipo === 'pasos' ? (
        <ol className="mt-2 flex flex-col gap-2">
          {items.map((t, i) => (
            <li key={i} className="flex gap-3 text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--surface)] text-[0.8125rem] font-bold text-[var(--accent)] shadow-[0_1px_0_var(--sand-deep)]">
                {i + 1}
              </span>
              <span className="min-w-0">{t}</span>
            </li>
          ))}
        </ol>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {items.map((t, i) => (
            <li key={i} className="flex gap-3 text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]">
              <span className="mt-2 size-1.5 shrink-0 rounded-full bg-[var(--lav)]" aria-hidden="true" />
              <span className="min-w-0">{t}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function PasoVista({
  paso,
  hecho,
  onCerrar,
  onCompletar,
  onDesmarcar,
}: {
  paso: Paso | undefined;
  hecho: boolean;
  onCerrar: () => void;
  onCompletar: (n: number) => void;
  /** Solo si el paso se marcó hoy: permite desmarcarlo. */
  onDesmarcar?: (n: number) => void;
}) {
  const [enviando, setEnviando] = useState(false);
  const etapa = paso ? ETAPAS.find((e) => e.id === paso.etapa) : undefined;

  return (
    <Capa
      abierta={!!paso}
      onCerrar={onCerrar}
      titulo={paso ? `Paso ${paso.n} de 21` : 'Paso'}
      pie={
        paso &&
        (hecho ? (
          <div className="flex flex-col gap-2">
            <button type="button" onClick={onCerrar} className="btn-3d" data-foco-inicial>
              Volver
            </button>
            {onDesmarcar && (
              <button type="button" onClick={() => onDesmarcar(paso.n)} className="btn-suave">
                Desmarcar: todavía no lo hice
              </button>
            )}
          </div>
        ) : (
          <button
            type="button"
            className="btn-3d"
            aria-disabled={enviando}
            onClick={() => {
              if (enviando) return;
              setEnviando(true);
              onCompletar(paso.n);
              window.setTimeout(() => setEnviando(false), 600);
            }}
          >
            <Check className="size-5" strokeWidth={3} aria-hidden="true" />
            Hice mi práctica
          </button>
        ))
      }
    >
      {paso && (
        <article className="pt-2">
          <p className="text-[0.8125rem] font-semibold text-[var(--accent)]">
            Etapa {paso.etapa} · {etapa?.nombre} · {paso.min} {paso.min === 1 ? 'minuto' : 'minutos'}
          </p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]">
            {paso.titulo}
          </h1>

          <section aria-label="Lía te cuenta" className="tarjeta-3d mt-4 p-4">
            <div className="flex items-center gap-3">
              <span className="relative size-10 shrink-0 overflow-hidden rounded-full">
                <Image src="/img/lia-retrato.webp" alt="" fill sizes="40px" className="object-cover" />
              </span>
              <p className="font-[family-name:var(--font-script)] text-[1.5rem] leading-none text-[var(--brand-plum)]">Lía te cuenta</p>
            </div>
            <Plegable key={paso.n} texto={paso.cuenta} lineas={4} clase="mt-3 text-[1rem] leading-relaxed text-[var(--text-primary)]" mas="Seguir leyendo" />
          </section>

          <section aria-labelledby="tu-practica" className="mt-6">
            <h2 id="tu-practica" className="text-[1rem] font-bold text-[var(--text-primary)]">
              Tu micropráctica
            </h2>
            {paso.practica.map((t, i) => (
              <p key={i} className="mt-2 text-[1rem] leading-relaxed text-[var(--text-primary)]">
                {t}
              </p>
            ))}
            <div className="mt-4">
              <Temporizador key={paso.n} minutos={paso.min} />
            </div>
            {paso.apoyo.length > 0 && (
              <div className="mt-4 flex flex-col gap-3">
                {paso.apoyo.map((a, i) => (
                  <ApoyoBloque key={i} a={a} />
                ))}
              </div>
            )}
          </section>

          {paso.minima && (
            <section aria-label="Si hoy no puedes" className="mt-4 flex gap-3 rounded-[var(--radius-card)] bg-[var(--lav-soft)] p-4">
              <Feather className="mt-0.5 size-5 shrink-0 text-[var(--brand-plum)]" aria-hidden="true" />
              <p className="text-[0.875rem] leading-relaxed text-[var(--text-primary)]">
                <strong className="font-bold">Si hoy no puedes con más:</strong> {paso.minima}
              </p>
            </section>
          )}

          <figure className="borde-degrade mt-6 rounded-[var(--radius-card)] px-4 py-4 text-center">
            <figcaption className="text-[0.8125rem] font-semibold text-[var(--text-tertiary)]">Frase para llevar</figcaption>
            <blockquote className="mt-1 font-[family-name:var(--font-display)] text-[1.25rem] leading-snug font-bold text-[var(--brand-plum)]">
              «{paso.frase}»
            </blockquote>
          </figure>
        </article>
      )}
    </Capa>
  );
}
