'use client';

// MI MURO — el jardín: una flor por cada día que volvió. Ninguna se marchita.
// Calendario del mes con navegación ← → + dos datos con conteo animado + nota de Lía.

import { useState } from 'react';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Contador } from './Contador';
import { Lavanda } from '../onboarding/Lavanda';
import { claveDia, DIAS_CORTOS } from '../../medidor/contenido';
import { esFlor, flores, minutosParaTi, type Datos } from './datos';

const EASE = [0.16, 1, 0.3, 1] as const;

export function Muro({ datos, hoy }: { datos: Datos; hoy: Date }) {
  const reduce = useReducedMotion();
  const [mes, setMes] = useState(() => new Date(hoy.getFullYear(), hoy.getMonth(), 1));
  const [ai, mi] = datos.inicio.split('-').map(Number);
  const primerMes = new Date(ai, mi - 1, 1);
  const esteMes = new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  const puedeAtras = mes > primerMes;
  const puedeAdelante = mes < esteMes;

  const diasMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const huecos = (new Date(mes.getFullYear(), mes.getMonth(), 1).getDay() + 6) % 7;
  const claveHoy = claveDia(hoy);
  const nombreMesSolo = mes.toLocaleDateString('es', { month: 'long' });
  const nombreMes = `${nombreMesSolo.charAt(0).toUpperCase()}${nombreMesSolo.slice(1)} ${mes.getFullYear()}`;
  const floresMes = Array.from({ length: diasMes }, (_, i) => claveDia(new Date(mes.getFullYear(), mes.getMonth(), i + 1))).filter((k) =>
    esFlor(datos.dias[k]),
  ).length;
  const total = flores(datos);
  const minutos = minutosParaTi(datos);
  const hoyTieneFlor = esFlor(datos.dias[claveHoy]);

  return (
    <div>
      <header>
        <p className="text-[0.8125rem] font-semibold text-[var(--text-tertiary)]">Tu Muro de Florecimiento</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]">
          Ninguna flor <span className="text-[var(--accent)]">se marchita</span>
        </h1>
      </header>

      <section aria-label={`Calendario de ${nombreMes}: ${floresMes} flores`} className="tarjeta-3d mt-4 p-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() - 1, 1))}
            disabled={!puedeAtras}
            aria-label="Mes anterior"
            className="flex size-11 items-center justify-center rounded-full border border-[var(--border-sand)] bg-[var(--surface)] text-[var(--text-secondary)] shadow-[0_2px_0_var(--sand-deep)] transition-transform duration-100 active:translate-y-0.5 disabled:opacity-40 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <p className="font-[family-name:var(--font-display)] text-[1.25rem] font-bold text-[var(--text-primary)]" aria-live="polite">
            {nombreMes}
          </p>
          <button
            type="button"
            onClick={() => setMes(new Date(mes.getFullYear(), mes.getMonth() + 1, 1))}
            disabled={!puedeAdelante}
            aria-label="Mes siguiente"
            className="flex size-11 items-center justify-center rounded-full border border-[var(--border-sand)] bg-[var(--surface)] text-[var(--text-secondary)] shadow-[0_2px_0_var(--sand-deep)] transition-transform duration-100 active:translate-y-0.5 disabled:opacity-40 disabled:shadow-none focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center" aria-hidden="true">
          {DIAS_CORTOS.map((d, i) => (
            <span key={i} className="text-[0.8125rem] font-semibold text-[var(--text-tertiary)]">
              {d}
            </span>
          ))}
        </div>
        <ol className="mt-1 grid grid-cols-7 gap-1">
          {Array.from({ length: huecos }, (_, i) => (
            <li key={`h${i}`} aria-hidden="true" />
          ))}
          {Array.from({ length: diasMes }, (_, i) => {
            const d = i + 1;
            const k = claveDia(new Date(mes.getFullYear(), mes.getMonth(), d));
            const flor = esFlor(datos.dias[k]);
            const esHoy = k === claveHoy;
            const futuro = k > claveHoy;
            return (
              <li
                key={k}
                aria-label={`${d}${esHoy ? ', hoy' : ''}${flor ? ', con flor' : ''}`}
                className={`relative flex h-12 flex-col items-center rounded-xl pt-1 ${
                  flor
                    ? 'bg-[linear-gradient(180deg,transparent_40%,color-mix(in_oklab,var(--sunset)_45%,transparent))]'
                    : futuro
                      ? 'bg-[color-mix(in_oklab,var(--surface-2)_50%,transparent)]'
                      : 'bg-[var(--surface-2)] shadow-[inset_0_1px_3px_rgb(var(--tinta-rgb)/0.08)]'
                } ${esHoy ? 'outline-dashed outline-[1.5px] -outline-offset-1 outline-[var(--accent)]' : ''}`}
              >
                <span className={`text-[0.6875rem] leading-none font-semibold ${futuro ? 'text-[var(--text-tertiary)] opacity-60' : 'text-[var(--text-secondary)]'}`}>
                  {d}
                </span>
                {flor && <Lavanda crece={!reduce} retraso={Math.min(i * 0.02, 0.5)} className="h-8 w-4" />}
              </li>
            );
          })}
        </ol>
      </section>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="tarjeta-3d p-4">
          <p className="font-[family-name:var(--font-display)] text-[2rem] leading-none font-bold text-[var(--brand-plum)] tabular-nums">
            <Contador valor={total} />
          </p>
          <p className="mt-1 text-[0.8125rem] font-medium text-[var(--text-secondary)]">
            {total === 1 ? 'flor desde que empezaste' : 'flores desde que empezaste'}
          </p>
        </div>
        <div className="tarjeta-3d p-4">
          <p className="font-[family-name:var(--font-display)] text-[2rem] leading-none font-bold text-[var(--brand-plum)] tabular-nums">
            <Contador valor={minutos} />
          </p>
          <p className="mt-1 text-[0.8125rem] font-medium text-[var(--text-secondary)]">
            {minutos === 1 ? 'minuto que fue solo para ti' : 'minutos que fueron solo para ti'}
          </p>
        </div>
      </div>

      <motion.aside
        className="mt-3 flex items-center gap-3 rounded-[var(--radius-card)] bg-[var(--lav-soft)] p-4"
        initial={reduce ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE, delay: 0.4 }}
      >
        <span className="relative size-11 shrink-0 overflow-hidden rounded-full">
          <Image src="/img/lia-retrato.webp" alt="" fill sizes="44px" className="object-cover" />
        </span>
        <p className="text-[0.875rem] leading-relaxed text-[var(--text-primary)]">
          {total === 0
            ? 'Tu primera flor aparece cuando me cuentes cómo llegas hoy o hagas tu paso.'
            : hoyTieneFlor
              ? 'La flor de hoy ya está aquí. Si un día no vienes, tu jardín te espera igual.'
              : 'Si un día no vienes, tu jardín te espera igual.'}{' '}
          <span className="font-[family-name:var(--font-script)] text-[1.5rem] leading-none text-[var(--brand-plum)]">Lía</span>
        </p>
      </motion.aside>
    </div>
  );
}
