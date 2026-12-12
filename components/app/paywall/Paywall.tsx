'use client';

// Pantalla de pago de la app (50 · C1 + C4). Con prueba gratis, el visual principal es la
// línea de tiempo honesta (hoy → días de prueba → primer cobro con fecha exacta). El copy
// sale de FICHA-AVATAR: titular = su dolor elegido en la bienvenida; subtítulo = mecanismo
// (las 3 R de Lía, sofisticación 4); microcopy = objeciones (compromiso → cancelas cuando
// quieras; tiempo → 3 minutos; abandono → no pierdes nada).
// Precios REALES decididos en ESTADO.md: $7.99/mes o $39/año, 7 días gratis.
// Se dibuja solo en el navegador (PaywallCliente usa ssr:false), por eso lee localStorage al iniciar.

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { track } from '@/lib/medir';
import Link from 'next/link';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { Check, Clock, Lock, Sprout, X } from 'lucide-react';
import { useCheckoutPendiente } from '@/components/landing/ui';
import { leerRespuestas, momentoCorto, type DolorId, type Respuestas } from '@/components/app/onboarding/contenido';

const EASE = [0.16, 1, 0.3, 1] as const;

const PLANES = {
  anual: {
    nombre: 'Anual',
    porMes: '3.25',
    detalle: 'US$39 al año',
    cobro: 'US$39',
    renueva: 'cada año',
    href: process.env.NEXT_PUBLIC_HOTMART_APP_ANUAL_URL ?? '',
  },
  mensual: {
    nombre: 'Mensual',
    porMes: '7.99',
    detalle: 'US$7.99 cada mes',
    cobro: 'US$7.99',
    renueva: 'cada mes',
    href: process.env.NEXT_PUBLIC_HOTMART_APP_MENSUAL_URL ?? '',
  },
} as const;
type PlanId = keyof typeof PLANES;
const ORDEN: PlanId[] = ['anual', 'mensual'];

/* El titular nombra lo que ella eligió como su peso (FICHA-AVATAR · dolores 1-5). */
const SOLTAR: Record<DolorId, string> = {
  poder: 'poder con todo',
  nadie: 'hacerlo todo sola',
  molesto: 'callarte lo que necesitas',
  culpa: 'ganarte el descanso',
  egoista: 'ponerte al final',
  otra: 'ser la fuerte siempre',
};

function fechaCorta(d: Date) {
  return d.toLocaleDateString('es', { day: 'numeric', month: 'long' });
}

function beneficios(r: Respuestas | null) {

  const momento = r?.momento ? momentoCorto(r.momento) : 'cuando puedas';
  return [
    `Tu carta diaria de Lía, según cómo llegas`,
    `3 minutos ${momento}, 21 pasos guiados`,
    r?.practicaHecha ? 'Tu muro de flores, que ya tiene la primera' : 'Tu muro de flores: si faltas un día, no pierdes nada',
  ];
}

/* Salida clara siempre visible dentro de la barra fija. */
function AhoraNo() {
  return (
    <Link href="/" className="flex min-h-11 shrink-0 items-center px-2 text-[0.8125rem] font-semibold text-[var(--text-secondary)] underline decoration-[var(--border-sand)] underline-offset-4">
      Ahora no
    </Link>
  );
}

/* Precio por mes que cuenta de 0 a su valor al entrar y al elegir ese plan. */
function PrecioAnimado({ valor, activo }: { valor: string; activo: boolean }) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(reduce ? Number(valor) : 0);
  const texto = useTransform(mv, (v) => '$' + v.toFixed(2));
  useEffect(() => {
    if (reduce) {
      mv.set(Number(valor));
      return;
    }
    mv.set(activo ? 0 : mv.get());
    const c = animate(mv, Number(valor), { duration: 0.6, ease: EASE });
    return () => c.stop();
  }, [activo, valor, reduce, mv]);
  return <motion.span className="block font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums">{texto}</motion.span>;
}

export function Paywall() {
  const reduce = useReducedMotion();
  const [r] = useState<Respuestas | null>(leerRespuestas);
  const [plan, setPlan] = useState<PlanId>('anual');
  const radios = useRef<(HTMLButtonElement | null)[]>([]);
  const elegido = PLANES[plan];
  const disponible = elegido.href.startsWith('http');
  const { pendiente, sinSenal, onClick } = useCheckoutPendiente(elegido.href);

  const hoy = new Date();
  const cobro = new Date(hoy);
  cobro.setDate(hoy.getDate() + 7);

  const nombre = r?.nombre.trim() ?? '';
  const soltar = SOLTAR[r?.dolor ?? 'poder'];

  const fila = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.05 + i * 0.07, duration: 0.4, ease: EASE } };

  useEffect(() => {
    track('paywall_visto', { plan: 'anual' });
  }, []);

  const elegir = (id: PlanId) => {
    if (id !== plan) track('paywall_plan_elegido', { plan: id });
    setPlan(id);
    if (navigator.vibrate) navigator.vibrate(12);
  };

  // Grupo de radios accesible: flechas mueven la selección y el foco (tabindex itinerante).
  const teclas = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const paso = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!paso) return;
    e.preventDefault();
    const sig = (i + paso + ORDEN.length) % ORDEN.length;
    elegir(ORDEN[sig]);
    radios.current[sig]?.focus();
  };

  return (
    <main className="app-fondo min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[27.5rem] flex-col px-5">
        <header className="flex h-14 items-center justify-between pt-2">
          <Link href="/app/bienvenida" aria-label="Volver a tu bienvenida" className="-ml-2 flex size-11 items-center justify-center rounded-full text-[var(--text-secondary)]">
            <X size={22} aria-hidden="true" />
          </Link>
          <p className="font-[family-name:var(--font-display)] text-[0.8125rem] text-[var(--text-secondary)]">
            De Luchar a <span className="font-[family-name:var(--font-script)] text-2xl text-[var(--brand-plum)]">Merecer</span>
          </p>
          <span className="size-11" aria-hidden="true" />
        </header>

        <div className="flex-1 pb-40">
          <motion.h1
            {...fila(0)}
            className="mt-2 font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-[1.15] tracking-[-0.01em] text-balance text-[var(--text-primary)]"
          >
            {nombre ? `${nombre}, ya` : 'Ya'} no tienes que <span className="text-[var(--accent)]">{soltar}</span>
          </motion.h1>
          <motion.p {...fila(1)} className="mt-2 text-base leading-normal text-[var(--text-secondary)]">
            Las <strong className="font-semibold text-[var(--text-primary)]">3 R de Lía</strong> (reconocer, recuperarte, recibir) en{' '}
            <strong className="font-semibold text-[var(--text-primary)]">3 minutos al día</strong>, sin culpa.
          </motion.p>

          <motion.ul {...fila(2)} className="mt-4 flex flex-col gap-2" aria-label="Lo que se abre hoy">
            {beneficios(r).map((b) => (
              <li key={b} className="flex items-start gap-3 text-[0.8125rem] font-medium leading-snug text-[var(--text-primary)]">
                <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--accent)_12%,transparent)]" aria-hidden="true">
                  <Check size={12} strokeWidth={3} color="var(--accent)" />
                </span>
                {b}
              </li>
            ))}
          </motion.ul>

          {/* Visual principal: la línea de tiempo de la prueba (50 · C4) */}
          <motion.section {...fila(3)} className="tarjeta-3d mt-4 p-4" aria-label="Cómo funciona tu prueba gratis">
            <ol className="relative flex flex-col gap-3">
              <motion.span
                aria-hidden="true"
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1 }}
                transition={{ delay: 0.45, duration: 0.6, ease: EASE }}
                className="absolute bottom-6 left-[0.6875rem] top-3 w-0.5 origin-top rounded-full bg-[linear-gradient(180deg,var(--accent),var(--accent)_45%,var(--border-sand)_70%)]"
              />
              <li className="relative flex gap-3">
                <span className="gota gota-ambar !size-6 shrink-0" aria-hidden="true">
                  <Check size={12} strokeWidth={3} />
                </span>
                <div>
                  <p className="text-base font-semibold leading-snug text-[var(--text-primary)]">Hoy: empiezas sin pagar</p>
                  <p className="text-[0.8125rem] leading-snug text-[var(--text-secondary)]">Abres tu primera carta hoy mismo.</p>
                </div>
              </li>
              <li className="relative flex gap-3">
                <span className="gota !size-6 shrink-0" aria-hidden="true">
                  <Sprout size={12} strokeWidth={2.5} />
                </span>
                <div>
                  <p className="text-base font-semibold leading-snug text-[var(--text-primary)]">7 días solo para ti</p>
                  <p className="text-[0.8125rem] leading-snug text-[var(--text-secondary)]">Sin dejarte para después.</p>
                </div>
              </li>
              <li className="relative flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-[var(--sand-deep)] bg-[var(--surface)]" aria-hidden="true" />
                <div>
                  <motion.p
                    key={plan}
                    initial={reduce ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.15 }}
                    className="text-base font-semibold leading-snug text-[var(--text-primary)]"
                  >
                    Primer cobro: {elegido.cobro}
                  </motion.p>
                  <p className="text-[0.8125rem] leading-snug text-[var(--text-secondary)]">El {fechaCorta(cobro)} y luego {elegido.renueva}, solo si sigues.</p>
                </div>
              </li>
            </ol>
          </motion.section>

          {/* Planes: anual recomendado y preseleccionado; precio por mes + total visible.
              Misma lógica de relieve que las respuestas: la elegida queda hundida en ciruela. */}
          <motion.div {...fila(4)} role="radiogroup" aria-label="Elige tu plan" className="mt-6 flex flex-col gap-3">
            {ORDEN.map((id, i) => {
              const p = PLANES[id];
              const sel = plan === id;
              return (
                <button
                  key={id}
                  ref={(el) => {
                    radios.current[i] = el;
                  }}
                  type="button"
                  role="radio"
                  aria-checked={sel}
                  tabIndex={sel ? 0 : -1}
                  onClick={() => elegir(id)}
                  onKeyDown={(e) => teclas(e, i)}
                  className="opcion-3d relative !min-h-[4.5rem] !rounded-[1.25rem]"
                >
                  
                  {sel ? (
                    <span className="gota gota-ambar !size-6 shrink-0" aria-hidden="true">
                      <Check size={14} strokeWidth={3} />
                    </span>
                  ) : (
                    <span aria-hidden="true" className="size-6 shrink-0 rounded-full border-2 border-[var(--sand-deep)] bg-[var(--surface)]" />
                  )}
                  <span className="flex-1">
                    <span className="flex items-center gap-2 text-base font-bold">
                      {p.nombre}
                      {id === 'anual' && (
                        <motion.span
                          initial={reduce ? false : { scale: 0.8, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', bounce: 0.3, duration: 0.4, delay: 0.6 }}
                          className="rounded-full bg-[var(--sunset)] px-2 py-0.5 text-xs font-bold text-[var(--accent-deep)]"
                        >
                          Ahorras 59%
                        </motion.span>
                      )}
                    </span>
                    <span className={`block text-[0.8125rem] font-medium ${sel ? 'opacity-85' : 'text-[var(--text-secondary)]'}`}>{p.detalle}</span>
                  </span>
                  <span className="text-right">
                    <PrecioAnimado valor={p.porMes} activo={sel} />
                    <span className={`block text-[0.8125rem] font-semibold ${sel ? 'opacity-85' : 'text-[var(--text-tertiary)]'}`}>al mes</span>
                  </span>
                </button>
              );
            })}
          </motion.div>

          <p className="mt-6 flex items-center justify-center gap-2 text-[0.8125rem] text-[var(--text-tertiary)]">
            <Lock size={16} aria-hidden="true" /> Precios en USD · Pago procesado por Hotmart.
          </p>
        </div>
      </div>

      {/* CTA fijo con el plan elegido */}
      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-[var(--border-sand)] bg-[color-mix(in_oklab,var(--surface)_94%,transparent)] backdrop-blur-md">
        <div className="mx-auto w-full max-w-[27.5rem] px-5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
          {disponible ? (
            <>
              <a href={elegido.href} onClick={onClick} className="btn-3d" aria-disabled={pendiente} aria-busy={pendiente}>
                {pendiente ? 'Abriendo Hotmart…' : 'Empezar mis 7 días gratis'}
              </a>
              <div className="mt-1 flex min-h-11 items-center justify-between gap-3">
                <p className="text-[0.8125rem] text-[var(--text-secondary)]">
                  {sinSenal ? 'Sin conexión. Toca de nuevo con señal.' : 'Hoy $0 · Cancelas cuando quieras'}
                </p>
                <AhoraNo />
              </div>
            </>
          ) : (
            // Estado sin enlace de pago configurado: aviso informativo, no un botón falso.
            <p role="status" className="flex items-center justify-center gap-2 py-2 text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
              <Clock size={16} aria-hidden="true" /> La prueba gratis abre muy pronto.
              <AhoraNo />
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
