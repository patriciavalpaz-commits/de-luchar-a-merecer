'use client';

// Bienvenida de la app (onboarding anónimo · 02B + 50). Cada respuesta personaliza lo que
// sigue: el nombre y el dolor vuelven en el reconocimiento, el ánimo elige la intro de la
// primera práctica y el momento fija la hora del recordatorio. Todo se guarda en el celular
// (no pide cuenta antes de dar valor); el login va después del pago (secuencia maestra).

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { track } from '@/lib/medir';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  Armchair,
  BatteryLow,
  Check,
  ChevronLeft,
  CloudRain,
  Coffee,
  Footprints,
  Hand,
  Heart,
  Hourglass,
  MessageCircle,
  Moon,
  PenLine,
  Play,
  RotateCcw,
  Sprout,
  Sun,
  Sunrise,
  Clock,
  WifiOff,
  Weight,
  Wind,
  Flower2,
  type LucideIcon,
} from 'lucide-react';
import { Lavanda } from './Lavanda';
import {
  ANIMOS,
  DOLORES,
  INTENTOS,
  INTRO_PRACTICA,
  MOMENTOS,
  RESPUESTAS_VACIAS,
  CLAVE_BIENVENIDA,
  animoTexto,
  momentoCorto,
  nombreVisible,
  reconocimiento,
  type AnimoId,
  type DolorId,
  type IntentoId,
  type MomentoId,
  type Respuestas,
} from './contenido';

const PASOS = [
  'bienvenida',
  'nombre',
  'dolor',
  'intento',
  'reconocimiento',
  'animo',
  'momento',
  'practica',
  'flor',
  'preparando',
] as const;
type Paso = (typeof PASOS)[number];

const CLAVE = CLAVE_BIENVENIDA;
const EASE = [0.16, 1, 0.3, 1] as const;

const ICONO_DOLOR: Record<DolorId, LucideIcon> = {
  poder: Weight,
  nadie: Hand,
  molesto: MessageCircle,
  culpa: Armchair,
  egoista: Heart,
  otra: PenLine,
};
const ICONO_INTENTO: Record<IntentoId, LucideIcon> = {
  exigian: Hourglass,
  volvi: RotateCcw,
  primera: Footprints,
};
const ICONO_ANIMO: Record<AnimoId, LucideIcon> = {
  tranquila: Sun,
  cansada: BatteryLow,
  abrumada: CloudRain,
  esperanza: Sprout,
};
const ICONO_MOMENTO: Record<MomentoId, LucideIcon> = {
  despertar: Sunrise,
  tarde: Coffee,
  noche: Moon,
  nose: Clock,
};

type Guardado = { paso: Paso; r: Respuestas };

function leerGuardado(): Guardado | null {
  try {
    const crudo = window.localStorage.getItem(CLAVE);
    if (!crudo) return null;
    const g = JSON.parse(crudo) as Guardado;
    if (!PASOS.includes(g.paso)) return null;
    return { paso: g.paso, r: { ...RESPUESTAS_VACIAS, ...g.r } };
  } catch {
    // Datos corruptos o almacenamiento bloqueado (navegación privada): se empieza de cero.
    return null;
  }
}

function guardar(g: Guardado): boolean {
  try {
    window.localStorage.setItem(CLAVE, JSON.stringify(g));
    return true;
  } catch {
    return false;
  }
}

function puedeGuardar(): boolean {
  try {
    window.localStorage.setItem(`${CLAVE}:prueba`, '1');
    window.localStorage.removeItem(`${CLAVE}:prueba`);
    return true;
  } catch {
    return false;
  }
}

/* ── Conexión: el onboarding funciona sin señal; solo el pago la necesita ── */
function useEnLinea() {
  const [enLinea, setEnLinea] = useState(true);
  useEffect(() => {
    const actualizar = () => setEnLinea(navigator.onLine);
    actualizar();
    window.addEventListener('online', actualizar);
    window.addEventListener('offline', actualizar);
    return () => {
      window.removeEventListener('online', actualizar);
      window.removeEventListener('offline', actualizar);
    };
  }, []);
  return enLinea;
}

export function Onboarding() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const enLinea = useEnLinea();
  // Retoma donde quedó (si cerró la app a mitad de camino). Este componente solo se
  // renderiza en el navegador (OnboardingCliente lo carga sin SSR), así que puede leer
  // el almacenamiento en el estado inicial.
  const [inicial] = useState(leerGuardado);
  const [paso, setPaso] = useState<Paso>(() =>
    inicial ? (inicial.paso === 'preparando' ? 'flor' : inicial.paso) : 'bienvenida'
  );
  const [r, setR] = useState<Respuestas>(() => inicial?.r ?? RESPUESTAS_VACIAS);
  const [dir, setDir] = useState(1);
  const [sinMemoria] = useState(() => !puedeGuardar());

  useEffect(() => {
    guardar({ paso, r });
  }, [paso, r]);

  const indice = PASOS.indexOf(paso);
  const ir = useCallback((destino: Paso) => {
    // Solo los avances cuentan (retomar o volver atrás no re-emite pasos: 36).
    if (PASOS.indexOf(destino) > PASOS.indexOf(paso)) {
      if (paso === 'bienvenida') track('onboarding_iniciado');
      else track('onboarding_paso_completado', { paso, numero: PASOS.indexOf(paso) });
      if (destino === 'preparando') track('onboarding_completado');
    }
    setDir(PASOS.indexOf(destino) >= PASOS.indexOf(paso) ? 1 : -1);
    setPaso(destino);
  }, [paso]);
  const siguiente = useCallback(() => ir(PASOS[Math.min(indice + 1, PASOS.length - 1)]), [ir, indice]);
  const atras = () => ir(PASOS[Math.max(indice - 1, 0)]);
  const actualizar = (parcial: Partial<Respuestas>) => setR((prev) => ({ ...prev, ...parcial }));

  // Progreso real: arranca en 8% (nunca en 0) y llega a 100% en "preparando".
  const total = PASOS.length - 1;
  const progreso = Math.round(8 + (Math.max(indice - 1, 0) / (total - 1)) * 92);
  const conCabecera = paso !== 'bienvenida' && paso !== 'preparando';
  const atrasPermitido = paso !== 'flor';

  const variantes = {
    entra: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 40 }),
    centro: { opacity: 1, x: 0, transition: { duration: reduce ? 0.2 : 0.3, ease: EASE } },
    sale: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -24, transition: { duration: 0.2, ease: EASE } }),
  };

  return (
    <main className="app-fondo min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[27.5rem] flex-col px-5 pb-[max(16px,env(safe-area-inset-bottom))]">
        {!enLinea && (
          <p
            role="status"
            className="mt-3 flex items-center gap-2 rounded-[1.25rem] bg-[var(--surface-2)] px-4 py-2 text-[0.8125rem] font-medium text-[var(--text-secondary)]"
          >
            <WifiOff size={16} aria-hidden="true" /> Sin conexión. Puedes seguir: tus respuestas se guardan en tu celular.
          </p>
        )}
        {sinMemoria && (
          <p role="status" className="mt-3 rounded-[1.25rem] bg-[var(--surface-2)] px-4 py-2 text-[0.8125rem] font-medium text-[var(--text-secondary)]">
            Tu navegador no deja guardar el avance. Puedes seguir, pero si cierras esta página empezarás de nuevo.
          </p>
        )}

        {conCabecera && (
          <header className="flex h-14 items-center gap-3 pt-2">
            <button
              type="button"
              onClick={atras}
              disabled={!atrasPermitido}
              aria-label="Volver al paso anterior"
              className="-ml-2 flex size-11 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] disabled:opacity-0"
            >
              <ChevronLeft size={24} aria-hidden="true" />
            </button>
            <div
              className="progreso-3d flex-1"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progreso}
              aria-label="Avance de tu bienvenida"
            >
              <span style={{ width: `${progreso}%` }} />
            </div>
            <span className="w-10 text-right text-[12px] font-semibold tabular-nums text-[var(--text-tertiary)]">{progreso}%</span>
          </header>
        )}

        <AnimatePresence mode="wait" custom={dir} initial={false}>
          <motion.div
            key={paso}
            custom={dir}
            variants={variantes}
            initial="entra"
            animate="centro"
            exit="sale"
            className="flex flex-1 flex-col"
          >
            {paso === 'bienvenida' && <PasoBienvenida onEmpezar={siguiente} retoma={r.nombre !== ''} />}
            {paso === 'nombre' && (
              <PasoNombre valor={r.nombre} onCambio={(nombre) => actualizar({ nombre })} onSeguir={siguiente} />
            )}
            {paso === 'dolor' && (
              <PasoDolor
                r={r}
                onElegir={(dolor) => actualizar({ dolor })}
                onPropio={(dolorPropio) => actualizar({ dolorPropio })}
                onSeguir={siguiente}
              />
            )}
            {paso === 'intento' && (
              <Pregunta
                titulo="¿Qué pasó con otras cosas que probaste?"
                apoyo="No hay respuesta incorrecta."
                opciones={INTENTOS.map((o) => ({ id: o.id, texto: o.texto, icono: ICONO_INTENTO[o.id] }))}
                elegido={r.intento}
                onElegir={(id) => actualizar({ intento: id as IntentoId })}
                onSeguir={siguiente}
                nota="Te lo pregunto para no repetir lo que no te sirvió. Aquí nadie te va a exigir de más."
              />
            )}
            {paso === 'reconocimiento' && <PasoReconocimiento r={r} onSeguir={siguiente} />}
            {paso === 'animo' && <PasoAnimo r={r} onElegir={(animo) => actualizar({ animo })} onSeguir={siguiente} />}
            {paso === 'momento' && (
              <Pregunta
                titulo="¿Cuándo puedes darte 3 minutos?"
                apoyo="A esa hora te dejo tu práctica lista. Puedes cambiarla cuando quieras."
                opciones={MOMENTOS.map((o) => ({ id: o.id, texto: o.texto, icono: ICONO_MOMENTO[o.id] }))}
                elegido={r.momento}
                onElegir={(id) => actualizar({ momento: id as MomentoId })}
                onSeguir={siguiente}
                nota="Y si un día no puedes, no pasa nada: tu práctica te espera sin culpa."
              />
            )}
            {paso === 'practica' && (
              <PasoPractica
                r={r}
                onTerminar={(hecha) => {
                  actualizar({ practicaHecha: hecha });
                  siguiente();
                }}
              />
            )}
            {paso === 'flor' && <PasoFlor r={r} onSeguir={siguiente} />}
            {paso === 'preparando' && (
              <PasoPreparando r={r} enLinea={enLinea} onVerPlan={() => router.push('/app/plan')} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </main>
  );
}

/* ─────────────────────────── Piezas compartidas ─────────────────────────── */

function Titulo({ children, apoyo }: { children: ReactNode; apoyo?: string }) {
  return (
    <div className="mt-6">
      <h1 className="font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-[1.15] tracking-[-0.01em] text-balance text-[var(--text-primary)]">
        {children}
      </h1>
      {apoyo && <p className="mt-2 text-[0.9375rem] leading-normal text-[var(--text-secondary)]">{apoyo}</p>}
    </div>
  );
}

function Pie({ children }: { children: ReactNode }) {
  return <div className="mt-auto flex flex-col gap-2 pt-6">{children}</div>;
}

/* Línea de Lía al pie de las preguntas que avanzan solas: explica por qué pregunta y
   acompaña (llena el pie con sentido, no con aire). */
function NotaLia({ children, enBloque = false }: { children: ReactNode; enBloque?: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.45, duration: 0.4, ease: EASE }}
      className={`flex items-center gap-3 ${enBloque ? 'mt-8' : 'mt-auto pt-6'}`}
    >
      <span className="relative size-12 shrink-0 overflow-hidden rounded-full border-2 border-[var(--surface)] shadow-[var(--elev-1)]">
        <Image src="/img/lia-esperanza.webp" alt="" fill sizes="48px" className="object-cover object-[50%_14%]" />
      </span>
      <p className="flex-1 rounded-[1.25rem] rounded-bl-[0.25rem] bg-[var(--lav-soft)] px-4 py-3 text-[0.8125rem] font-medium leading-snug text-[var(--text-primary)]">
        {children}
      </p>
    </motion.div>
  );
}

/* Flechas del teclado dentro de un grupo de opciones: mueven el foco entre ellas. */
function moverConFlechas(e: KeyboardEvent<HTMLDivElement>) {
  const paso = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
  if (!paso) return;
  const botones = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'));
  const actual = botones.indexOf(document.activeElement as HTMLButtonElement);
  e.preventDefault();
  botones[(actual + paso + botones.length) % botones.length]?.focus();
}

/* Selección única con auto-avance: se ve la elección 300 ms y avanza; bloquea el doble toque. */
function useAutoAvance(onSeguir: () => void) {
  const bloqueado = useRef(false);
  const t = useRef<number | null>(null);
  useEffect(() => () => {
    if (t.current) window.clearTimeout(t.current);
  }, []);
  return (accion: () => void) => {
    if (bloqueado.current) return;
    bloqueado.current = true;
    accion();
    if (navigator.vibrate) navigator.vibrate(10);
    t.current = window.setTimeout(onSeguir, 300);
  };
}

function Pregunta({
  titulo,
  apoyo,
  opciones,
  elegido,
  onElegir,
  onSeguir,
  nota,
}: {
  titulo: string;
  apoyo?: string;
  opciones: { id: string; texto: string; icono: LucideIcon }[];
  elegido: string | null;
  onElegir: (id: string) => void;
  onSeguir: () => void;
  nota: ReactNode;
}) {
  const reduce = useReducedMotion();
  const elegir = useAutoAvance(onSeguir);
  return (
    <>
      <div className="my-auto pb-4">
      <Titulo apoyo={apoyo}>{titulo}</Titulo>
      <div role="radiogroup" aria-label={titulo} onKeyDown={moverConFlechas} className="mt-8 flex flex-col gap-3">
        {opciones.map((o, i) => {
          const Icono = o.icono;
          const sel = elegido === o.id;
          return (
            <motion.button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={sel}
              className="opcion-3d"
              onClick={() => elegir(() => onElegir(o.id))}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.07, duration: 0.3, ease: EASE }}
            >
              <span className="gota" aria-hidden="true">
                <Icono size={20} />
              </span>
              <span className="flex-1">{o.texto}</span>
              {sel && (
                <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 20 }}>
                  <Check size={20} strokeWidth={2.5} aria-hidden="true" />
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>
      <NotaLia enBloque>{nota}</NotaLia>
      </div>
    </>
  );
}

/* ─────────────────────────────── Pasos ─────────────────────────────── */

function PasoBienvenida({ onEmpezar, retoma }: { onEmpezar: () => void; retoma: boolean }) {
  const reduce = useReducedMotion();
  const entrada = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.1 + i * 0.07, duration: 0.45, ease: EASE } };
  return (
    <>
      <div className="relative -mx-5 h-[52dvh] min-h-[20rem] max-h-[30rem] overflow-hidden">
        <Image
          src="/img/lia-esperanza.webp"
          alt="Lía en un campo de lavanda, mirando el cielo al atardecer"
          fill
          priority
          sizes="(max-width: 440px) 100vw, 440px"
          className="object-cover object-[50%_18%]"
          style={{ maskImage: 'linear-gradient(180deg, black 60%, transparent 100%)', WebkitMaskImage: 'linear-gradient(180deg, black 60%, transparent 100%)' }}
        />
      </div>
      <div className="-mt-8 relative">
        <motion.p {...entrada(0)} className="font-[family-name:var(--font-display)] text-[0.9375rem] text-[var(--text-secondary)]">
          De Luchar a <span className="font-[family-name:var(--font-script)] text-[1.625rem] text-[var(--brand-plum)]">Merecer</span>
        </motion.p>
        <motion.h1
          {...entrada(1)}
          className="mt-2 font-[family-name:var(--font-display)] text-[32px] font-bold leading-[1.12] tracking-[-0.01em] text-[var(--text-primary)]"
        >
          {retoma ? 'Qué bueno que volviste.' : <>Hola, soy <span className="text-[var(--accent)]">Lía</span>.</>}
        </motion.h1>
        <motion.p {...entrada(2)} className="mt-3 text-[16px] leading-normal text-[var(--text-secondary)]">
          {retoma ? (
            <>Seguimos justo donde lo dejaste. Sin apuro.</>
          ) : (
            <>
              Antes de empezar quiero conocerte. Son <strong className="font-semibold text-[var(--text-primary)]">2 minutos</strong>, y al
              final te espera tu primera práctica.
            </>
          )}
        </motion.p>
        {!retoma && (
          <motion.ol {...entrada(3)} className="mt-6 grid grid-cols-3 gap-2" aria-label="Lo que vas a hacer">
            {[
              { icono: MessageCircle, texto: 'Me cuentas cómo llegas' },
              { icono: Wind, texto: 'Respiras conmigo 30 s' },
              { icono: Flower2, texto: 'Nace tu primera flor' },
            ].map(({ icono: Icono, texto }) => (
              <li key={texto} className="flex flex-col items-center gap-2 text-center text-xs font-semibold leading-snug text-[var(--text-secondary)]">
                {/* Plano a propósito: son ilustración, no botones (el relieve es solo para lo que se toca). */}
                <span className="flex size-10 items-center justify-center rounded-full bg-[var(--lav-soft)] text-[var(--lav)]" aria-hidden="true">
                  <Icono size={20} />
                </span>
                {texto}
              </li>
            ))}
          </motion.ol>
        )}
      </div>
      <Pie>
        <motion.div {...entrada(4)}>
          <button type="button" className="btn-3d" onClick={onEmpezar}>
            {retoma ? 'Seguir donde quedé' : 'Empezar'}
          </button>
        </motion.div>
        <p className="text-center text-[0.8125rem] text-[var(--text-tertiary)]">Sin cuenta para empezar.</p>
      </Pie>
    </>
  );
}

/* CTA siempre vivo: si el campo está vacío, al tocarlo enfoca el campo y explica qué falta. */
function useCampoRequerido(vacio: boolean) {
  const ref = useRef<HTMLInputElement>(null);
  const [aviso, setAviso] = useState(false);
  const intentar = (seguir: () => void) => {
    if (vacio) {
      setAviso(true);
      ref.current?.focus();
      if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
      return;
    }
    seguir();
  };
  return { ref, aviso: aviso && vacio, intentar };
}

function PasoNombre({ valor, onCambio, onSeguir }: { valor: string; onCambio: (v: string) => void; onSeguir: () => void }) {
  const vacio = valor.trim().length === 0;
  const { ref, aviso, intentar } = useCampoRequerido(vacio);
  return (
    <form
      className="flex flex-1 flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        intentar(onSeguir);
      }}
    >
      <Titulo apoyo="Así te voy a llamar en tus cartas.">¿Cómo te llamo?</Titulo>
      <label htmlFor="nombre" className="sr-only">
        Tu nombre
      </label>
      <input
        id="nombre"
        ref={ref}
        aria-invalid={aviso}
        aria-describedby={aviso ? 'nombre-aviso' : undefined}
        className="campo-3d mt-8"
        value={valor}
        onChange={(e) => onCambio(e.target.value.slice(0, 30))}
        placeholder="Tu nombre de pila"
        autoComplete="given-name"
        autoCapitalize="words"
        enterKeyHint="next"
        maxLength={30}
        autoFocus
      />
      {aviso && (
        <p id="nombre-aviso" role="alert" className="mt-2 text-[0.8125rem] font-semibold text-[var(--error)]">
          Escribe tu nombre para seguir.
        </p>
      )}
      {/* Vista previa de su primera carta: el nombre aparece mientras lo escribe. */}
      <div className="my-auto py-8">
      <div className="tarjeta-3d relative overflow-hidden p-6" aria-hidden="true">
        <Lavanda className="absolute right-4 top-4 h-14 w-5 opacity-80" />
        <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-[var(--text-tertiary)]">Tu primera carta</p>
        <p className="mt-3 font-[family-name:var(--font-script)] text-[2rem] leading-tight text-[var(--brand-plum)]">
          Querida {vacio ? '…' : valor.trim()},
        </p>
        <p className="mt-2 text-[0.9375rem] leading-normal text-[var(--text-secondary)]">
          hoy empezamos despacio. No tienes que hacerlo perfecto: solo llegar como estás.
        </p>
        <p className="mt-3 text-right font-[family-name:var(--font-script)] text-2xl text-[var(--brand-plum)]">Lía</p>
      </div>
      </div>
      <Pie>
        <button type="submit" className="btn-3d">
          Continuar
        </button>
      </Pie>
    </form>
  );
}

function PasoDolor({
  r,
  onElegir,
  onPropio,
  onSeguir,
}: {
  r: Respuestas;
  onElegir: (d: DolorId) => void;
  onPropio: (v: string) => void;
  onSeguir: () => void;
}) {
  const reduce = useReducedMotion();
  const elegir = useAutoAvance(onSeguir);
  const otra = r.dolor === 'otra';
  const { ref, aviso, intentar } = useCampoRequerido(r.dolorPropio.trim().length === 0);
  return (
    <>
      <div className={otra ? '' : 'my-auto pb-4'}>
      <Titulo apoyo={`${nombreVisible(r)}, elige la que más te pesa hoy.`}>¿Cuál de estas frases te suena más?</Titulo>
      <div role="radiogroup" aria-label="La frase que más te suena" onKeyDown={moverConFlechas} className="mt-6 flex flex-col gap-3">
        {DOLORES.filter((o) => o.id !== 'otra' || otra).map((o, i) => {
          const Icono = ICONO_DOLOR[o.id];
          const sel = r.dolor === o.id;
          return (
            <motion.button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={sel}
              className="opcion-3d"
              onClick={() => (o.id === 'otra' ? onElegir('otra') : elegir(() => onElegir(o.id)))}
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 + i * 0.07, duration: 0.3, ease: EASE }}
            >
              <span className="gota" aria-hidden="true">
                <Icono size={20} />
              </span>
              <span className="flex-1">{o.texto}</span>
              {sel && <Check size={20} strokeWidth={2.5} aria-hidden="true" />}
            </motion.button>
          );
        })}
      </div>
      {!otra && (
        <button type="button" className="btn-suave mt-2 underline decoration-[var(--border-sand)] underline-offset-4" onClick={() => onElegir('otra')}>
          <PenLine size={16} aria-hidden="true" /> Es otra cosa: la escribo yo
        </button>
      )}
      {!otra && <NotaLia enBloque>No hay frase correcta. Con la que elijas escribo tus cartas.</NotaLia>}
      </div>
      {otra && (
        <div className="mt-4">
          <label htmlFor="dolor-propio" className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
            Escríbela con tus palabras
          </label>
          <input
            id="dolor-propio"
            ref={ref}
            aria-invalid={aviso}
            className="campo-3d mt-2 text-[16px]"
            value={r.dolorPropio}
            onChange={(e) => onPropio(e.target.value.slice(0, 80))}
            placeholder="Por ejemplo: nunca tengo un rato para mí"
            maxLength={80}
            autoFocus
          />
        </div>
      )}
      {otra ? (
        <Pie>
          <button type="button" className="btn-3d" onClick={() => intentar(onSeguir)}>
            Continuar
          </button>
          {aviso && (
            <p role="alert" className="text-center text-[0.8125rem] font-semibold text-[var(--error)]">
              Escribe tu frase para seguir.
            </p>
          )}
        </Pie>
      ) : null}
    </>
  );
}

function PasoReconocimiento({ r, onSeguir }: { r: Respuestas; onSeguir: () => void }) {
  const reduce = useReducedMotion();
  const t = reconocimiento(r);
  const fila = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.15 + i * 0.08, duration: 0.4, ease: EASE } };
  useEffect(() => {
    if (navigator.vibrate) navigator.vibrate(8);
  }, []);
  return (
    <>
      <motion.div {...fila(0)} className="tarjeta-3d relative mt-6 h-[12.5rem] overflow-hidden">
        <Image
          src="/img/lia-ventana.webp"
          loading="eager"
          alt="Lía mirando la lluvia por la ventana, con una taza al lado"
          fill
          sizes="(max-width: 440px) 100vw, 440px"
          className="object-cover object-[60%_30%]"
        />
      </motion.div>
      <motion.h1
        {...fila(1)}
        className="mt-6 font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-[1.15] text-[var(--text-primary)]"
      >
        {nombreVisible(r)}, <span className="text-[var(--accent)]">no eres tú</span>.
      </motion.h1>
      <motion.p {...fila(2)} className="mt-3 text-[16px] leading-normal text-[var(--text-primary)]">
        {r.dolor === 'otra' && r.dolorPropio.trim() ? <>«{r.dolorPropio.trim()}». </> : null}
        {t.patron}
      </motion.p>
      <motion.p {...fila(3)} className="mt-3 text-[16px] leading-normal text-[var(--text-secondary)]">
        {t.causa}
      </motion.p>
      <motion.p {...fila(4)} className="borde-degrade mt-4 flex gap-3 rounded-[1.25rem] p-4 [--relleno:var(--lav-soft)] text-[0.9375rem] font-semibold leading-normal text-[var(--text-primary)]">
        <Lavanda className="h-10 w-4 shrink-0" />
        {t.mecanismo}
      </motion.p>
      <Pie>
        <button type="button" className="btn-3d" onClick={onSeguir}>
          Continuar
        </button>
      </Pie>
    </>
  );
}

function PasoAnimo({ r, onElegir, onSeguir }: { r: Respuestas; onElegir: (a: AnimoId) => void; onSeguir: () => void }) {
  const reduce = useReducedMotion();
  const elegir = useAutoAvance(onSeguir);
  return (
    <>
      <div className="my-auto pb-4">
      <Titulo apoyo="Esto es tu termómetro. Lo marcas cada día y yo me adapto a cómo llegas.">¿Cómo te sientes hoy?</Titulo>
      <div role="radiogroup" aria-label="Cómo te sientes hoy" onKeyDown={moverConFlechas} className="mt-8 grid grid-cols-2 gap-3">
        {ANIMOS.map((o, i) => {
          const Icono = ICONO_ANIMO[o.id];
          return (
            <motion.button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={r.animo === o.id}
              className="tecla-3d"
              onClick={() => elegir(() => onElegir(o.id))}
              initial={reduce ? false : { opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.08 + i * 0.07, duration: 0.3, ease: EASE }}
            >
              <span className={r.animo === o.id ? 'gota gota-ambar' : 'gota'} aria-hidden="true">
                <Icono size={24} />
              </span>
              {o.texto}
            </motion.button>
          );
        })}
      </div>
      <NotaLia enBloque>No hay días buenos ni malos: solo cómo llegas. Según lo que marques, cambio la práctica de hoy.</NotaLia>
      </div>
    </>
  );
}

const CICLOS = 3;
const SEG_CICLO = 10; // 4 s inhala + 6 s exhala

function PasoPractica({ r, onTerminar }: { r: Respuestas; onTerminar: (hecha: boolean) => void }) {
  const [empezo, setEmpezo] = useState(false);
  const [seg, setSeg] = useState(0);
  const total = CICLOS * SEG_CICLO;
  const termino = seg >= total;

  useEffect(() => {
    if (!empezo || termino) return;
    const t = window.setInterval(() => setSeg((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [empezo, termino]);

  const enCiclo = seg % SEG_CICLO;
  const ciclo = Math.min(Math.floor(seg / SEG_CICLO) + 1, CICLOS);
  const fase = termino ? 'Listo' : !empezo ? 'Cuando quieras' : enCiclo < 4 ? 'Inhala…' : 'Exhala…';
  const intro = INTRO_PRACTICA[r.animo ?? 'cansada'];

  return (
    <>
      <Titulo>Tu primera práctica</Titulo>
      <p className="mt-2 text-[0.9375rem] leading-normal text-[var(--text-secondary)]">
        {intro} Inhala en 4 y suelta el aire en 6.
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
          <Image src="/img/lia-respira.webp" loading="eager" alt="Lía respirando con los ojos cerrados" fill sizes="148px" className="object-cover object-[50%_20%]" />
        </div>
      </div>

      <div className="mt-6 text-center" aria-live="polite">
        <p className="font-[family-name:var(--font-display)] text-2xl font-bold text-[var(--text-primary)]">{fase}</p>
        <p className="mt-1 text-[0.8125rem] font-semibold tabular-nums text-[var(--text-tertiary)]">
          {termino ? '3 de 3 respiraciones' : empezo ? `Respiración ${ciclo} de ${CICLOS} · quedan ${total - seg} s` : '3 respiraciones · 30 segundos'}
        </p>
      </div>

      <Pie>
        {!empezo && (
          <button type="button" className="btn-3d" onClick={() => setEmpezo(true)}>
            <span className="play" aria-hidden="true">
              <Play size={14} fill="currentColor" />
            </span>
            Empezar a respirar
          </button>
        )}
        {termino && (
          <button type="button" className="btn-3d" onClick={() => onTerminar(true)}>
            Terminé
          </button>
        )}
        {!termino && (
          <button type="button" className="btn-suave" onClick={() => onTerminar(false)}>
            {empezo ? 'Terminar antes' : 'Ahora no, la hago después'}
          </button>
        )}
      </Pie>
    </>
  );
}

function PasoFlor({ r, onSeguir }: { r: Respuestas; onSeguir: () => void }) {
  const reduce = useReducedMotion();
  const nombre = nombreVisible(r);
  useEffect(() => {
    if (navigator.vibrate) navigator.vibrate([10, 40, 16]);
  }, []);
  const fila = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.9 + i * 0.08, duration: 0.4, ease: EASE } };
  return (
    <>
      <div className="my-auto pt-6">
      <div className="tarjeta-3d relative h-[15rem] overflow-hidden">
        <Image
          src="/img/lia-libre.webp"
          loading="eager"
          alt="Lía bailando feliz en un campo de lavanda al atardecer"
          fill
          sizes="(max-width: 440px) 100vw, 440px"
          className="object-cover object-[50%_25%]"
        />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--surface)_70%,transparent))]" />
      </div>
      <motion.h1
        {...fila(0)}
        className="mt-6 font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-[1.15] text-[var(--text-primary)]"
      >
        {r.practicaHecha ? (
          <>
            {nombre}, nació tu <span className="text-[var(--accent)]">primera flor</span>
          </>
        ) : (
          <>
            {nombre}, tu <span className="text-[var(--accent)]">primera flor</span> te espera
          </>
        )}
      </motion.h1>
      <motion.p {...fila(1)} className="mt-3 text-[16px] leading-normal text-[var(--text-secondary)]">
        {r.practicaHecha
          ? 'Te diste 30 segundos solo para ti, sin culpa. Eso ya cuenta.'
          : 'Cuando hagas tu primera práctica, nace en tu muro. Y ninguna flor se marchita, aunque faltes un día.'}
      </motion.p>
      {/* Mini muro: la flor nace en su celda, no encima de la ilustración. */}
      <motion.div {...fila(2)} className="tarjeta-3d mt-4 flex items-center gap-4 p-4">
        <span className="flex h-16 w-12 shrink-0 items-end justify-center rounded-xl bg-[var(--lav-soft)]">
          {r.practicaHecha ? (
            <Lavanda crece retraso={reduce ? 0 : 1.1} className="h-14 w-5" />
          ) : (
            <Sprout size={20} className="mb-4 text-[var(--lav)]" aria-hidden="true" />
          )}
        </span>
        <span className="flex-1">
          <span className="block text-base font-semibold text-[var(--text-primary)]">Tu muro de flores</span>
          <span className="block text-[0.8125rem] leading-snug text-[var(--text-secondary)]">
            {r.practicaHecha ? 'Día 1 · 1 flor. Ninguna se marchita.' : 'Día 1 · tu primera flor te espera.'}
          </span>
        </span>
      </motion.div>
      </div>
      <Pie>
        <button type="button" className="btn-3d" onClick={onSeguir}>
          Preparar mi refugio
        </button>
      </Pie>
    </>
  );
}

function PasoPreparando({ r, enLinea, onVerPlan }: { r: Respuestas; enLinea: boolean; onVerPlan: () => void }) {
  const reduce = useReducedMotion();
  // Cada línea en gerundio mientras se prepara y en pasado cuando ya está hecha.
  const lineas = [
    { haciendo: 'Leyendo cómo llegas hoy…', hecho: `Cómo llegas hoy: ${animoTexto(r.animo)}` },
    { haciendo: 'Escribiendo tu primera carta de Lía…', hecho: `Tu primera carta, escrita para ${nombreVisible(r)}` },
    { haciendo: 'Guardando tu momento del día…', hecho: `Tus 3 minutos: ${momentoCorto(r.momento)}` },
    r.practicaHecha
      ? { haciendo: 'Plantando tu primera flor…', hecho: 'Tu primera flor, ya en tu muro' }
      : { haciendo: 'Preparando tu muro de flores…', hecho: 'Tu muro de flores, listo' },
  ];
  const [activa, setActiva] = useState(0);
  const [pct, setPct] = useState(0);
  const completo = activa >= lineas.length;

  useEffect(() => {
    if (completo) return;
    const t = window.setTimeout(() => setActiva((a) => a + 1), reduce ? 500 : 1150);
    return () => window.clearTimeout(t);
  }, [activa, completo, reduce]);

  // Anillo con mesetas: sube hacia la meta de la línea actual y se detiene al cambiar.
  useEffect(() => {
    const meta = Math.min(100, Math.round(((activa + (completo ? 0 : 0.7)) / lineas.length) * 100));
    if (pct >= meta) return;
    const t = window.setTimeout(() => setPct((p) => Math.min(meta, p + 3)), 28);
    return () => window.clearTimeout(t);
  }, [pct, activa, completo, lineas.length]);

  const R = 52;
  const C = 2 * Math.PI * R;
  return (
    <div className="flex flex-1 flex-col" aria-busy={!completo}>
      <div className="relative mx-auto mt-auto size-[8rem]">
        <svg viewBox="0 0 128 128" className="size-full -rotate-90" aria-hidden="true">
          <circle cx="64" cy="64" r={R} fill="none" stroke="var(--surface-2)" strokeWidth="10" />
          <circle
            cx="64"
            cy="64"
            r={R}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - pct / 100)}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center font-[family-name:var(--font-display)] text-2xl font-bold tabular-nums text-[var(--text-primary)]">
          {pct}%
        </span>
      </div>
      <h1 className="mt-8 text-center font-[family-name:var(--font-display)] text-[1.75rem] font-bold leading-[1.15] text-balance text-[var(--text-primary)]">
        {completo ? (
          <>
            Tu <span className="text-[var(--accent)]">refugio</span> te espera, {nombreVisible(r)}
          </>
        ) : (
          'Preparando tu refugio…'
        )}
      </h1>
      <p className="mt-2 text-center text-[0.9375rem] leading-normal text-[var(--text-secondary)]">
        Una carta de Lía al día, tus 3 minutos y tu muro de flores.
      </p>
      <ul className="tarjeta-3d borde-degrade mt-6 flex flex-col gap-4 p-4" aria-live="polite">
        {lineas.map((linea, i) => {
          const estado = i < activa ? 'hecha' : i === activa ? 'activa' : 'pendiente';
          const l = estado === 'hecha' ? linea.hecho : linea.haciendo;
          return (
            <li key={linea.hecho} className={`flex items-start gap-3 text-[0.9375rem] leading-snug ${estado === 'pendiente' ? 'opacity-40' : ''}`}>
              <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center">
                {estado === 'hecha' ? (
                  <motion.span
                    initial={reduce ? false : { scale: 0.5 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                    className="gota gota-ambar !size-6"
                  >
                    <Check size={14} strokeWidth={3} aria-hidden="true" />
                  </motion.span>
                ) : estado === 'activa' ? (
                  <span className="size-3 animate-pulse rounded-full bg-[var(--accent)]" />
                ) : (
                  <span className="size-3 rounded-full border-2 border-[var(--text-tertiary)]" />
                )}
              </span>
              <span className={estado === 'hecha' ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'}>{l}</span>
            </li>
          );
        })}
      </ul>
      <Pie>
        {completo && (
          <motion.div initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.3, ease: EASE }}>
            <button type="button" className="btn-3d" onClick={onVerPlan} disabled={!enLinea}>
              Quiero seguir con Lía
            </button>
            <p className="mt-2 text-center text-[0.8125rem] leading-snug text-[var(--text-secondary)]">
              {enLinea
                ? 'Ahí ves los planes y eliges con calma.'
                : 'Necesitas conexión para seguir. Tus respuestas siguen guardadas.'}
            </p>
          </motion.div>
        )}
      </Pie>
    </div>
  );
}
