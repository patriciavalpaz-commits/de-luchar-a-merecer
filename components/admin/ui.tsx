'use client';

// Piezas visuales del panel: tarjeta, número héroe, "Sin datos", barras (Tufte: etiqueta directa,
// sin rejilla, color solo con significado) y avisos. Todo con los tokens de la marca.

import { useEffect, useState, type ReactNode } from 'react';
import { animate, motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, CheckCircle2, Info, Minus } from 'lucide-react';
import { Contador } from '@/components/app/refugio/Contador';
import type { Aviso, Seccion } from './tipos';

export const EASE = [0.16, 1, 0.3, 1] as const;

export function Tarjeta({ titulo, ayuda, children, className = '', destacada = false }: { titulo?: string; ayuda?: string; children: ReactNode; className?: string; destacada?: boolean }) {
  return (
    <section className={`tarjeta-3d p-5 ${destacada ? 'borde-degrade' : ''} ${className}`}>
      {titulo && <h2 className="text-[1.0625rem] font-semibold text-[var(--text-primary)]">{titulo}</h2>}
      {ayuda && <p className="mt-1 text-[0.8125rem] leading-relaxed text-[var(--text-secondary)]">{ayuda}</p>}
      {children}
    </section>
  );
}

export function SinDatos({ por, chico = false }: { por: string; chico?: boolean }) {
  return (
    <span className="inline-flex flex-col">
      <span className={`leading-none font-bold text-[var(--text-tertiary)] ${chico ? 'text-[1rem]' : 'font-[family-name:var(--font-display)] text-[1.375rem]'}`}>Sin datos</span>
      <span className="mt-1 text-[0.75rem] leading-snug text-[var(--text-secondary)]">{por}</span>
    </span>
  );
}

/** Cifra con su unidad (US$, %) más chica, para que el número mande y no se salga de la tarjeta. */
export function Cifra({ texto }: { texto: string }) {
  const m = texto.match(/^(.+?)\s?([A-Z]{0,3}\$|[A-Z]{3}|%)$/);
  if (!m) return <>{texto}</>;
  return (
    <>
      {m[1]}
      <span className={`${m[2] === '%' ? '' : 'ml-1 '}text-[0.6em] font-semibold`}>{m[2]}</span>
    </>
  );
}

/** Cifra con formato que cuenta desde 0 al aparecer (dinero, %). Respeta movimiento reducido. */
export function CifraViva({ valor, formato }: { valor: number; formato: (n: number) => string }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const c = animate(0, valor, { duration: 0.8, ease: EASE, onUpdate: (v) => setN(Number.isInteger(valor) ? Math.round(v) : Math.round(v * 100) / 100) });
    return () => c.stop();
  }, [valor, reduce]);
  return <Cifra texto={formato(reduce ? valor : n)} />;
}

/** Número héroe con comparación contra el periodo anterior. valor null = Sin datos. */
export function Kpi({
  titulo,
  valor,
  antes,
  formato,
  sinDatos = 'Todavía no hay registros',
  ayuda,
  destacado = false,
  i = 0,
  className = '',
  subirEsMalo = false,
  dosLineas = false,
}: {
  titulo: string;
  valor: number | null;
  antes?: number | null;
  formato?: (n: number) => string;
  sinDatos?: string;
  ayuda?: string;
  destacado?: boolean;
  i?: number;
  className?: string;
  subirEsMalo?: boolean;
  dosLineas?: boolean;
}) {
  const reduce = useReducedMotion();
  const dif = valor !== null && antes != null ? valor - antes : null;
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: EASE, delay: i * 0.06 }}
      className={`tarjeta-3d flex min-w-0 flex-col p-4 ${destacado ? 'borde-degrade' : ''} ${className}`}
    >
      <span className={`text-[0.8125rem] leading-5 font-semibold text-[var(--text-secondary)] ${dosLineas ? 'min-h-10' : ''}`}>{titulo}</span>
      <span className="mt-2 min-h-10">
        {valor === null ? (
          <SinDatos por={sinDatos} />
        ) : (
          <span className={`font-[family-name:var(--font-display)] text-[1.75rem] leading-none font-bold tabular-nums break-words ${destacado ? 'text-[var(--brand-plum)]' : 'text-[var(--text-primary)]'}`}>
            {formato ? <CifraViva valor={valor} formato={formato} /> : <Contador valor={valor} />}
          </span>
        )}
      </span>
      {dif !== null && antes != null && (
        <span className="mt-2 flex items-center gap-1 text-[0.75rem] text-[var(--text-secondary)]">
          {dif > 0 ? (
            <ArrowUpRight className={`size-3.5 ${subirEsMalo ? 'text-[var(--error)]' : 'text-[var(--olive)]'}`} aria-hidden />
          ) : dif < 0 ? (
            <ArrowDownRight className={`size-3.5 ${subirEsMalo ? 'text-[var(--olive)]' : 'text-[var(--error)]'}`} aria-hidden />
          ) : (
            <Minus className="size-3.5" aria-hidden />
          )}
          El mes anterior: {formato ? formato(antes) : antes}
        </span>
      )}
      {ayuda && <span className="mt-1 text-[0.75rem] leading-snug text-[var(--text-tertiary)]">{ayuda}</span>}
    </motion.div>
  );
}

/** Barra horizontal con su etiqueta y su número al lado (lectura directa). */
export function BarraFila({ nombre, valor, max, etiqueta, i = 0, tono = 'plum' }: { nombre: string; valor: number; max: number; etiqueta?: string; i?: number; tono?: 'plum' | 'ambar' | 'oliva' | 'error' }) {
  const reduce = useReducedMotion();
  const color = { plum: 'bg-[var(--brand-plum)]', ambar: 'bg-[var(--accent)]', oliva: 'bg-[var(--olive)]', error: 'bg-[var(--error)]' }[tono];
  const ancho = `${max > 0 ? Math.min(100, (valor / max) * 100) : 0}%`;
  return (
    <li>
      <div className="flex items-baseline justify-between gap-3 text-[0.875rem]">
        <span className="min-w-0 text-[var(--text-primary)]">{nombre}</span>
        <span className="shrink-0 font-semibold tabular-nums text-[var(--text-primary)]">{etiqueta ?? valor.toLocaleString('es')}</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={reduce ? { width: ancho } : { width: 0 }}
          animate={{ width: ancho }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.06 }}
        />
      </div>
    </li>
  );
}

/** Columnas verticales con el valor encima (series por día o por mes). */
export function Columnas({ datos, etiquetaEje, resaltar, alto = 'h-36', descripcion }: { datos: { clave: string; valor: number; marca?: boolean }[]; etiquetaEje: (clave: string, i: number) => string | null; resaltar?: string; alto?: string; descripcion: string }) {
  const reduce = useReducedMotion();
  const max = Math.max(1, ...datos.map((d) => d.valor));
  return (
    <div role="img" aria-label={descripcion}>
      <div className={`flex ${alto} items-end gap-0.5`}>
        {datos.map((d, i) => (
          <div key={d.clave} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
            {d.valor > 0 && datos.length <= 12 && <span className="text-[0.6875rem] font-semibold text-[var(--text-secondary)] tabular-nums">{d.valor}</span>}
            <motion.div
              className={`w-full max-w-8 rounded-t-sm ${d.clave === resaltar ? 'bg-[var(--accent)]' : 'bg-[var(--brand-plum)]'}`}
              initial={reduce ? false : { height: 0 }}
              animate={{ height: `${d.valor > 0 ? Math.max(4, (d.valor / max) * 100) : 1}%` }}
              transition={{ duration: 0.6, ease: EASE, delay: 0.15 + i * 0.015 }}
              style={{ opacity: d.valor > 0 ? 1 : 0.18 }}
            />
            <span className={`size-1.5 rounded-full ${d.marca ? 'bg-[var(--accent)]' : 'bg-transparent'}`} />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-0.5">
        {datos.map((d, i) => (
          <span key={d.clave} className="relative h-4 min-w-0 flex-1 text-[0.6875rem] text-[var(--text-tertiary)]">
            <span className={`absolute top-0 whitespace-nowrap ${i === datos.length - 1 && datos.length > 12 ? 'right-0' : i === 0 && datos.length > 12 ? 'left-0' : 'left-1/2 -translate-x-1/2'}`}>
              {etiquetaEje(d.clave, i) ?? ''}
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function Dato({ nombre, valor, alerta = false }: { nombre: string; valor: ReactNode; alerta?: boolean }) {
  return (
    <div>
      <dt className="text-[0.8125rem] text-[var(--text-secondary)]">{nombre}</dt>
      <dd className={`font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold tabular-nums ${alerta ? 'text-[var(--error)]' : 'text-[var(--text-primary)]'}`}>{valor}</dd>
    </div>
  );
}

const NOMBRE_SECCION: Record<Seccion, string> = { resumen: 'Resumen', ventas: 'Ventas', clientas: 'Clientas', uso: 'Uso', canales: 'Canales', salud: 'Salud', costos: 'Costos' };

/** Botón que lleva a otra sección del panel (en vez de decir "ve a buscarla"). */
export function IrA({ seccion, onIr, children }: { seccion: Seccion; onIr?: (s: Seccion) => void; children?: ReactNode }) {
  if (!onIr) return <strong>{NOMBRE_SECCION[seccion]}</strong>;
  return (
    <button type="button" onClick={() => onIr(seccion)} className="inline-flex min-h-11 items-center gap-1 font-semibold text-[var(--brand-plum)] underline decoration-[var(--accent)] underline-offset-4 transition-transform active:scale-[0.97]">
      {children ?? `Ir a ${NOMBRE_SECCION[seccion]}`}
      <ArrowRight className="size-4" aria-hidden />
    </button>
  );
}

export function AvisoTarjeta({ a, onIr }: { a: Aviso; onIr?: (s: Seccion) => void }) {
  const estilo = {
    mal: { caja: 'bg-[color-mix(in_oklab,var(--error)_12%,transparent)] text-[var(--error)]', Icono: AlertTriangle },
    aviso: { caja: 'bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-[var(--accent)]', Icono: AlertTriangle },
    info: { caja: 'bg-[var(--lav-soft)] text-[var(--brand-plum)]', Icono: Info },
  }[a.tono];
  return (
    <li className="tarjeta-3d flex gap-3 p-4">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${estilo.caja}`}>
        <estilo.Icono className="size-5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-[0.9375rem] font-semibold text-[var(--text-primary)]">{a.que}</p>
        <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">{a.porque}</p>
        <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-primary)]"><span className="font-semibold">Qué hacer: </span>{a.hacer}</p>
        {a.ir && <IrA seccion={a.ir} onIr={onIr} />}
      </div>
    </li>
  );
}

export function TodoEnOrden({ texto }: { texto: string }) {
  return (
    <div className="tarjeta-3d flex items-center gap-3 p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--olive)_14%,transparent)] text-[var(--olive)]">
        <CheckCircle2 className="size-5" aria-hidden />
      </span>
      <p className="text-[0.9375rem] font-semibold text-[var(--text-primary)]">{texto}</p>
    </div>
  );
}

export function Insignia({ tono, children }: { tono: 'ok' | 'aviso' | 'mal' | 'neutro'; children: ReactNode }) {
  const c = {
    ok: 'bg-[color-mix(in_oklab,var(--olive)_14%,transparent)] text-[var(--olive)]',
    aviso: 'bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-[var(--accent)]',
    mal: 'bg-[color-mix(in_oklab,var(--error)_12%,transparent)] text-[var(--error)]',
    neutro: 'bg-[var(--surface-2)] text-[var(--text-secondary)]',
  }[tono];
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[0.75rem] font-semibold whitespace-nowrap ${c}`}>{children}</span>;
}
