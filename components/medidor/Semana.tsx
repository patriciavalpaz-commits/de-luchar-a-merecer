'use client';

// Mi semana: 7 días con fechas reales y flechas para ver semanas anteriores.
// Un día sin logros no se castiga: se muestra como descanso.

import { useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ChevronLeft, ChevronRight, Flower2, Sun } from 'lucide-react';
import {
  DIAS_CORTOS,
  META_DIARIA,
  claveDia,
  inicioSemana,
  logroPorId,
  rangoSemana,
  sumarDias,
  type Datos,
} from './contenido';

const EASE = [0.16, 1, 0.3, 1] as const;
const ALTO_BARRA = 128; // px: alto de la barra llena (escala 4·8)

export function Semana({ datos, hoy, irAHoy }: { datos: Datos; hoy: Date; irAHoy: () => void }) {
  const reduce = useReducedMotion();
  const lunesActual = inicioSemana(hoy);
  const [atras, setAtras] = useState(0); // semanas hacia atrás

  // No se puede ir más atrás que la primera semana con logros guardados.
  const maxAtras = useMemo(() => {
    const conLogros = Object.keys(datos.dias).filter((k) => (datos.dias[k]?.length ?? 0) > 0).sort();
    if (conLogros.length === 0) return 0;
    const [a, m, d] = conLogros[0].split('-').map(Number);
    const primerLunes = inicioSemana(new Date(a, m - 1, d));
    return Math.max(0, Math.round((lunesActual.getTime() - primerLunes.getTime()) / (7 * 864e5)));
  }, [datos.dias, lunesActual]);

  const lunes = sumarDias(lunesActual, -7 * atras);
  const dias = Array.from({ length: 7 }, (_, i) => {
    const fecha = sumarDias(lunes, i);
    const clave = claveDia(fecha);
    const ids = datos.dias[clave] ?? [];
    return { fecha, clave, n: ids.length, ids, esHoy: clave === claveDia(hoy), futuro: fecha > hoy };
  });

  const total = dias.reduce((s, d) => s + d.n, 0);
  const diasConLogro = dias.filter((d) => d.n > 0).length;
  const diasLlenos = dias.filter((d) => d.n >= META_DIARIA).length;

  // El logro que más repitió esta semana.
  const masRepetido = (() => {
    const cuenta = new Map<string, number>();
    for (const d of dias) for (const id of d.ids) cuenta.set(id, (cuenta.get(id) ?? 0) + 1);
    let mejor: { id: string; n: number } | null = null;
    for (const [id, n] of cuenta) if (!mejor || n > mejor.n) mejor = { id, n };
    if (!mejor) return null;
    const logro = logroPorId(mejor.id, datos.propios);
    return logro ? { texto: logro.texto, n: mejor.n } : null;
  })();

  const esActual = atras === 0;

  return (
    <div>
      <p className="text-[0.8125rem] font-bold tracking-[0.14em] text-[var(--brand-plum)] uppercase">Mi semana</p>

      {/* Navegación entre semanas */}
      <div className="mt-2 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setAtras((n) => Math.min(n + 1, maxAtras))}
          disabled={atras >= maxAtras}
          aria-label="Semana anterior"
          className="tarjeta-3d flex size-12 shrink-0 items-center justify-center rounded-full! text-[var(--brand-plum)] transition-transform duration-100 active:scale-[0.95] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
        >
          <ChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <h1 className="text-center font-[family-name:var(--font-display)] text-[1.375rem] leading-tight font-bold text-[var(--text-primary)]">
          {rangoSemana(lunes)}
          {esActual && <span className="block text-[0.8125rem] font-semibold text-[var(--text-tertiary)] font-[family-name:var(--font-body)]">Esta semana</span>}
        </h1>
        <button
          type="button"
          onClick={() => setAtras((n) => Math.max(n - 1, 0))}
          disabled={esActual}
          aria-label="Semana siguiente"
          className="tarjeta-3d flex size-12 shrink-0 items-center justify-center rounded-full! text-[var(--brand-plum)] transition-transform duration-100 active:scale-[0.95] disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
        >
          <ChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>

      {/* Dato héroe + gráfico de apoyo */}
      <section aria-label="Logros de la semana" className="tarjeta-3d mt-6 p-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="font-[family-name:var(--font-display)] text-[2.5rem] leading-none font-bold text-[var(--brand-plum)] tabular-nums">
              {total}
            </p>
            <p className="mt-1 text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
              {total === 1 ? 'logro' : 'logros'} {esActual ? 'esta semana' : 'esa semana'}
            </p>
          </div>
          <p className="text-right text-[0.8125rem] leading-snug text-[var(--text-secondary)]">
            <strong className="text-[var(--text-primary)]">{diasConLogro} de 7</strong> días con algún logro
            {diasLlenos > 0 && (
              <>
                <br />
                <strong className="text-[var(--accent)]">{diasLlenos}</strong> con el medidor lleno
              </>
            )}
          </p>
        </div>

        <ol className="mt-6 grid grid-cols-7 items-end gap-2" style={{ height: `${ALTO_BARRA + 48}px` }}>
          {dias.map((d, i) => {
            const alto = Math.max(Math.min(d.n / META_DIARIA, 1) * ALTO_BARRA, d.n > 0 ? 12 : 4);
            const lleno = d.n >= META_DIARIA;
            return (
              <li key={d.clave} className="flex h-full flex-col items-center justify-end gap-1">
                <span className="text-[0.75rem] font-bold text-[var(--text-secondary)] tabular-nums">
                  {d.futuro ? '' : d.n > 0 ? d.n : ''}
                </span>
                <div className="relative flex w-full justify-center" style={{ height: `${ALTO_BARRA}px` }}>
                  <div className="absolute inset-x-1 bottom-0 top-0 rounded-full bg-[var(--surface-2)] shadow-[inset_0_1px_2px_rgb(var(--tinta-rgb)/0.12)]" />
                  {!d.futuro && (
                    <motion.div
                      className={`absolute inset-x-1 bottom-0 rounded-full ${
                        lleno
                          ? 'bg-[linear-gradient(180deg,color-mix(in_oklab,var(--accent)_70%,var(--sunset)),var(--accent))]'
                          : d.n > 0
                            ? 'bg-[var(--lav)]'
                            : 'bg-[var(--sand-deep)]'
                      }`}
                      initial={reduce ? false : { height: 0 }}
                      animate={{ height: alto }}
                      transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : i * 0.06 }}
                    />
                  )}
                </div>
                <span
                  className={`flex size-8 flex-col items-center justify-center rounded-full text-[0.6875rem] leading-none font-bold ${
                    d.esHoy ? 'bg-[var(--brand-plum)] text-[var(--surface)]' : 'text-[var(--text-tertiary)]'
                  }`}
                >
                  {DIAS_CORTOS[i]}
                  <span className="mt-1 font-semibold">{d.fecha.getDate()}</span>
                </span>
                <span className="sr-only">
                  {d.futuro ? 'todavía no llega' : `${d.n} ${d.n === 1 ? 'logro' : 'logros'}`}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[0.75rem] text-[var(--text-tertiary)]">
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-[var(--accent)]" aria-hidden="true" /> medidor lleno
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-[var(--lav)]" aria-hidden="true" /> algún logro
          </span>
          <span className="flex items-center gap-1">
            <span className="size-2 rounded-full bg-[var(--sand-deep)]" aria-hidden="true" /> descanso
          </span>
        </p>
      </section>

      {/* Lectura de Lía */}
      {total > 0 ? (
        <section aria-label="Lo que dice tu semana" className="borde-degrade mt-6 flex gap-3 rounded-[var(--radius-card)] p-4 shadow-[var(--elev-1)]">
          <span className="gota gota-ambar" aria-hidden="true">
            <Flower2 className="size-5" />
          </span>
          <div className="min-w-0">
            <p className="font-[family-name:var(--font-display)] text-[1.0625rem] leading-snug font-bold text-[var(--brand-plum)]">
              {masRepetido && masRepetido.n > 1 ? 'Lo que más repetiste' : 'Tu semana en una frase'}
            </p>
            <p className="mt-1 text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]">
              {masRepetido && masRepetido.n > 1
                ? `«${masRepetido.texto}» (${masRepetido.n} veces). Eso ya no es casualidad: lo estás haciendo tuyo.`
                : diasConLogro >= 4
                  ? 'Te tuviste en cuenta casi todos los días. Eso es merecer.'
                  : 'Cada logro que marcaste es un momento en que te elegiste. Ninguno es pequeño.'}
            </p>
          </div>
        </section>
      ) : (
        <section aria-label="Semana sin logros" className="tarjeta-3d mt-6 p-6 text-center">
          <span className="gota mx-auto" aria-hidden="true">
            <Sun className="size-5" />
          </span>
          <p className="mt-3 font-[family-name:var(--font-display)] text-[1.125rem] font-bold text-[var(--text-primary)]">
            {esActual ? 'Tu semana empieza con un logro' : 'Esta semana fue de descanso'}
          </p>
          <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
            {esActual
              ? 'Marca lo que lograste hoy y aquí lo vas a ver crecer, día a día.'
              : 'No hay logros guardados en estos días, y también está bien.'}
          </p>
          {esActual && (
            <button type="button" className="btn-3d mt-6" onClick={irAHoy}>
              Marcar mis logros de hoy
            </button>
          )}
        </section>
      )}
    </div>
  );
}
