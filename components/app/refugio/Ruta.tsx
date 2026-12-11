'use client';

// MI RUTA — el camino de las 3 R: banda ciruela con el mapa de 21 puntos + la lista de pasos
// de la etapa elegida (hechos, el de hoy, y los que se abren después, sin apuro).

import { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Check, ChevronRight, Lock, Play } from 'lucide-react';
import { claveDia } from '../../medidor/contenido';
import { cuantosHechos, ETAPAS, pasoDeHoy, type Datos } from './datos';
import { PASOS } from './pasos';

const EASE = [0.16, 1, 0.3, 1] as const;

// 21 puntos sobre una curva suave (viewBox 300×120): sube, ondula y termina arriba.
const PUNTOS = Array.from({ length: 21 }, (_, i) => {
  const t = i / 20;
  const x = 16 + t * 268;
  const y = 66 - t * 48 - Math.sin(t * Math.PI * 2) * 12;
  return { x, y };
});
const CAMINO = PUNTOS.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

function cuandoSeHizo(clave: string, hoy: Date): string {
  if (clave === claveDia(hoy)) return 'Hecho hoy';
  const [a, m, d] = clave.split('-').map(Number);
  const f = new Date(a, m - 1, d);
  const dias = Math.round((new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime() - f.getTime()) / 86_400_000);
  if (dias === 1) return 'Hecho ayer';
  return `Hecho el ${f.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}`;
}

export function Ruta({ datos, hoy, onAbrirPaso }: { datos: Datos; hoy: Date; onAbrirPaso: (n: number) => void }) {
  const reduce = useReducedMotion();
  const { paso: deHoy, hechoHoy } = pasoDeHoy(datos, hoy);
  const actual = deHoy ?? hechoHoy;
  const hechos = cuantosHechos(datos);
  const [etapaVista, setEtapaVista] = useState<1 | 2 | 3>(actual?.etapa ?? 3);
  const etapa = ETAPAS.find((e) => e.id === etapaVista)!;
  const pasosEtapa = PASOS.filter((p) => p.etapa === etapaVista);
  const siguienteN = deHoy?.n;

  return (
    <div>
      <header>
        <p className="text-[0.8125rem] font-semibold text-[var(--text-tertiary)]">Tu camino de 21 pasos</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]">
          {hechos === 21 ? (
            <>
              Hiciste los <span className="text-[var(--accent)]">21</span> pasos
            </>
          ) : (
            <>
              Vas en el paso <span className="text-[var(--accent)]">{actual?.n ?? 1}</span> de 21
            </>
          )}
        </h1>
      </header>

      {/* Banda ciruela: el mapa */}
      <section
        aria-label={`Mapa del camino: ${hechos} de 21 pasos hechos`}
        className="relative mt-4 overflow-hidden rounded-[var(--radius-card)] bg-[linear-gradient(160deg,var(--brand-plum),var(--plum-deep))] px-4 pt-4 pb-4 text-[var(--surface)] shadow-[0_4px_0_var(--plum-deep),var(--elev-2)]"
      >
        <div className="flex items-start justify-between text-[0.8125rem] font-semibold">
          <span className="opacity-90">
            Etapa {actual?.etapa ?? 3} · {ETAPAS.find((e) => e.id === (actual?.etapa ?? 3))?.nombre}
          </span>
          <span className="opacity-90">
            {hechos} {hechos === 1 ? 'paso hecho' : 'pasos hechos'}
          </span>
        </div>
        <p className="mt-1 text-right font-[family-name:var(--font-script)] text-[1.875rem] leading-none text-[var(--accent-on-dark)]">Merecer</p>
        <svg viewBox="0 0 300 84" className="-mt-2 w-full" aria-hidden="true">
          <path d={CAMINO} fill="none" stroke="var(--lila-luz)" strokeOpacity="0.35" strokeWidth="2" strokeDasharray="2 6" strokeLinecap="round" />
          {PUNTOS.map((p, i) => {
            const n = i + 1;
            const hecho = !!datos.hechos[n];
            const esHoy = n === actual?.n;
            return (
              <g key={n}>
                {esHoy && (
                  <motion.circle
                    cx={p.x}
                    cy={p.y}
                    r="11"
                    fill="var(--sunset)"
                    fillOpacity="0.35"
                    initial={reduce ? false : { scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.5, ease: EASE, delay: 0.4 }}
                    style={{ transformOrigin: `${p.x}px ${p.y}px` }}
                  />
                )}
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  r={esHoy ? 6 : 3.6}
                  fill={esHoy ? 'var(--sunset)' : hecho ? 'var(--surface)' : 'transparent'}
                  stroke={hecho || esHoy ? 'none' : 'var(--lila-luz)'}
                  strokeOpacity="0.7"
                  strokeWidth="1.4"
                  initial={reduce ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.1 + i * 0.03 }}
                />
              </g>
            );
          })}
        </svg>
        <div className="mt-2 grid grid-cols-3 gap-2" role="tablist" aria-label="Etapas">
          {ETAPAS.map((e) => {
            const listos = PASOS.filter((p) => p.etapa === e.id && datos.hechos[p.n]).length;
            const total = e.hasta - e.desde + 1;
            const activa = etapaVista === e.id;
            return (
              <button
                key={e.id}
                type="button"
                role="tab"
                aria-selected={activa}
                onClick={() => setEtapaVista(e.id)}
                className={`min-h-14 rounded-[var(--radius-button)] px-1 py-2 text-center transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lila-luz)] ${
                  activa ? 'bg-[rgb(255_253_249/0.16)] shadow-[inset_0_1px_0_rgb(255_253_249/0.25)]' : ''
                }`}
              >
                <span className="block font-[family-name:var(--font-display)] text-[1rem] font-bold">{e.nombre}</span>
                <span className="block text-[0.8125rem] opacity-90">
                  {listos === total ? 'hecho' : `${listos} de ${total}`}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Lista de pasos de la etapa */}
      <section aria-label={`Pasos de ${etapa.nombre}, ${etapa.rango}`} className="mt-4">
        <ul className="flex flex-col gap-3">
          {pasosEtapa.map((p, i) => {
            const hechoEl = datos.hechos[p.n];
            const esSiguiente = p.n === siguienteN;
            const bloqueado = !hechoEl && !esSiguiente;
            const porAbrir = siguienteN ? p.n - siguienteN : 0;
            const sub = hechoEl
              ? cuandoSeHizo(hechoEl, hoy)
              : esSiguiente
                ? `${p.min} minutos para ti`
                : hechoHoy && p.n === (PASOS.find((x) => !datos.hechos[x.n])?.n ?? 0)
                  ? 'Se abre mañana, sin apuro'
                  : porAbrir === 1
                    ? 'Se abre mañana, sin apuro'
                    : 'Se abre después, a tu ritmo';
            return (
              <motion.li
                key={p.n}
                initial={reduce ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: EASE, delay: i * 0.05 }}
              >
                <button
                  type="button"
                  disabled={bloqueado}
                  onClick={() => onAbrirPaso(p.n)}
                  aria-label={`Paso ${p.n}: ${p.titulo}. ${bloqueado ? sub : hechoEl ? `${sub}. Volver a leerlo` : 'Es tu paso de hoy'}`}
                  className={`flex min-h-[4.5rem] w-full items-center gap-3 rounded-[1.25rem] p-4 text-left transition-transform duration-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)] ${
                    esSiguiente
                      ? 'borde-degrade shadow-[var(--elev-2)] active:translate-y-0.5'
                      : bloqueado
                        ? 'border border-[var(--border-sand)] bg-[var(--surface-2)]'
                        : 'tarjeta-3d active:translate-y-0.5'
                  }`}
                >
                  <span className={`gota ${esSiguiente ? 'gota-ambar' : ''}`} aria-hidden="true">
                    {hechoEl ? (
                      <Check className="size-5 text-[var(--olive)]" strokeWidth={3} />
                    ) : esSiguiente ? (
                      <Play className="size-4 fill-current" />
                    ) : (
                      <Lock className="size-4" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    {esSiguiente && (
                      <span className="block text-[0.8125rem] font-bold tracking-[0.1em] text-[var(--accent)] uppercase">Hoy</span>
                    )}
                    <span className={`block text-[1rem] font-bold ${bloqueado ? 'text-[var(--text-secondary)]' : 'text-[var(--text-primary)]'}`}>
                      {p.n} · {p.titulo}
                    </span>
                    <span className="block truncate text-[0.8125rem] text-[var(--text-secondary)]">{sub}</span>
                  </span>
                  {!bloqueado && <ChevronRight className="size-5 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />}
                </button>
              </motion.li>
            );
          })}
        </ul>
      </section>

      {deHoy && (
        <div className="mt-6">
          <button type="button" onClick={() => onAbrirPaso(deHoy.n)} className="btn-3d">
            <span className="play" aria-hidden="true">
              <Play className="size-3.5 fill-current" />
            </span>
            Hacer mi paso de hoy
          </button>
        </div>
      )}
    </div>
  );
}
