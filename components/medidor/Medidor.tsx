'use client';

// Mi Medidor de Merecer — app de bolsillo (bono). Una misión por sección:
// Hoy = marcar logros y ver el medidor llenarse · Mi semana = ver el avance con fechas reales ·
// Llévala = ponerla en la pantalla de inicio. Todo vive en el celular (localStorage).

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  Flower2,
  HandHeart,
  Leaf,
  Plus,
  Smartphone,
  Sun,
  Wind,
  WifiOff,
  X,
  type LucideIcon,
} from 'lucide-react';
import { Lavanda } from '@/components/app/onboarding/Lavanda';
import { Anillo } from './Anillo';
import { Semana } from './Semana';
import { Llevala } from './Llevala';
import { Presentacion } from './Presentacion';
import {
  CLAVE_MEDIDOR,
  CLAVE_PRESENTACION,
  DATOS_VACIOS,
  GRUPOS,
  LARGO_MAXIMO_LOGRO,
  LOGROS,
  META_DIARIA,
  claveDia,
  diasSeguidos,
  fechaLarga,
  frasePorNivel,
  mensajeDelDia,
  type Datos,
  type GrupoId,
} from './contenido';

const EASE = [0.16, 1, 0.3, 1] as const;
type Vista = 'hoy' | 'semana' | 'llevala';

const VISTAS: { id: Vista; etiqueta: string; Icono: LucideIcon }[] = [
  { id: 'hoy', etiqueta: 'Hoy', Icono: Sun },
  { id: 'semana', etiqueta: 'Mi semana', Icono: CalendarDays },
  { id: 'llevala', etiqueta: 'Instalar', Icono: Smartphone },
];

const ICONO_GRUPO: Record<GrupoId, LucideIcon> = {
  cuide: Leaf,
  solte: Wind,
  recibi: HandHeart,
  propios: Flower2,
};

/* ── Guardado en el celular ──────────────────────────────────────── */

function leerDatos(): Datos {
  try {
    const crudo = window.localStorage.getItem(CLAVE_MEDIDOR);
    if (!crudo) return DATOS_VACIOS;
    const d = JSON.parse(crudo) as Partial<Datos>;
    return {
      dias: d.dias && typeof d.dias === 'object' ? d.dias : {},
      propios: Array.isArray(d.propios) ? d.propios : [],
      celebrados: Array.isArray(d.celebrados) ? d.celebrados : [],
    };
  } catch {
    // Datos dañados: se empieza de cero en lugar de romper la app.
    return DATOS_VACIOS;
  }
}

function guardarDatos(d: Datos): boolean {
  try {
    window.localStorage.setItem(CLAVE_MEDIDOR, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

function vistaDeLaDireccion(): Vista {
  const h = window.location.hash.replace('#', '');
  return h === 'semana' || h === 'llevala' ? h : 'hoy';
}

/* ── Hooks pequeños ──────────────────────────────────────────────── */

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

/** "Hoy" se recalcula al volver a la app (si la dejó abierta pasada la medianoche). */
function useHoy() {
  const [hoy, setHoy] = useState(() => new Date());
  useEffect(() => {
    const revisar = () => {
      const ahora = new Date();
      setHoy((h) => (claveDia(h) === claveDia(ahora) ? h : ahora));
    };
    document.addEventListener('visibilitychange', revisar);
    window.addEventListener('focus', revisar);
    const t = window.setInterval(revisar, 60_000);
    return () => {
      document.removeEventListener('visibilitychange', revisar);
      window.removeEventListener('focus', revisar);
      window.clearInterval(t);
    };
  }, []);
  return hoy;
}

/* ── Piezas de la pantalla Hoy ───────────────────────────────────── */

function CheckMarcado({ hecho }: { hecho: boolean }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      key={hecho ? 'si' : 'no'}
      className="flex"
      initial={hecho && !reduce ? { scale: 0.6 } : false}
      animate={{ scale: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
    >
      <Check className="size-4" strokeWidth={3} />
    </motion.span>
  );
}

function LogroBoton({
  texto,
  hecho,
  onToggle,
  extra,
}: {
  texto: string;
  hecho: boolean;
  onToggle: () => void;
  extra?: ReactNode;
}) {
  return (
    <li className="relative">
      <button type="button" role="checkbox" aria-checked={hecho} onClick={onToggle} className={`opcion-3d logro ${extra ? 'pr-16' : ''}`}>
        <span
          className={`flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${
            hecho
              ? 'border-transparent bg-[var(--accent)] text-[var(--surface)]'
              : 'border-[var(--sand-deep)] bg-[var(--surface-2)] text-transparent shadow-[inset_0_1px_2px_rgb(var(--tinta-rgb)/0.15)]'
          }`}
          aria-hidden="true"
        >
          <CheckMarcado hecho={hecho} />
        </span>
        <span className="min-w-0 flex-1">{texto}</span>
      </button>
      {extra}
    </li>
  );
}

function Hoja({
  abierta,
  onCerrar,
  titulo,
  children,
}: {
  abierta: boolean;
  onCerrar: () => void;
  titulo: string;
  children: ReactNode;
}) {
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!abierta) return;
    const tecla = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar();
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [abierta, onCerrar]);
  return (
    <AnimatePresence>
      {abierta && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[rgb(var(--tinta-rgb)/0.32)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onCerrar}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={titulo}
            className="w-full max-w-md rounded-t-[var(--radius-card)] bg-[var(--surface)] px-6 pt-6 pb-8 shadow-[var(--elev-2)]"
            initial={reduce ? { opacity: 0 } : { y: 48, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { y: 48, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ── App ─────────────────────────────────────────────────────────── */

export function Medidor() {
  const reduce = useReducedMotion();
  const enLinea = useEnLinea();
  const hoy = useHoy();
  const claveHoy = claveDia(hoy);

  const [datos, setDatos] = useState<Datos>(leerDatos);
  const [errorGuardar, setErrorGuardar] = useState(false);
  const [vista, setVista] = useState<Vista>(vistaDeLaDireccion);
  const [hojaAbierta, setHojaAbierta] = useState(false);
  const [nuevo, setNuevo] = useState('');
  const [celebrar, setCelebrar] = useState(false);
  const [faltaTexto, setFaltaTexto] = useState(false);
  const [abiertos, setAbiertos] = useState<string[]>([]);
  const [quitado, setQuitado] = useState<{ id: string; texto: string } | null>(null);
  // La presentación se ve sola la primera vez que abre la app.
  const [presentacion, setPresentacion] = useState(() => {
    try {
      return !localStorage.getItem(CLAVE_PRESENTACION);
    } catch {
      return false;
    }
  });
  const cerrarPresentacion = useCallback(() => {
    setPresentacion(false);
    try {
      localStorage.setItem(CLAVE_PRESENTACION, '1');
    } catch {
      // Sin almacenamiento (ventana privada): se volverá a mostrar la próxima vez, sin más efecto.
    }
  }, []);
  const campoRef = useRef<HTMLInputElement>(null);

  // El mensaje de Lía depende de AYER, no de lo que marque ahora: se calcula una vez por día.
  const [msj, setMsj] = useState(() => ({ clave: claveHoy, m: mensajeDelDia(datos, hoy) }));
  if (msj.clave !== claveHoy) setMsj({ clave: claveHoy, m: mensajeDelDia(datos, hoy) });
  const mensaje = msj.m;

  const marcadosHoy = useMemo(() => datos.dias[claveHoy] ?? [], [datos, claveHoy]);
  const cuantos = marcadosHoy.length;
  const racha = diasSeguidos(datos.dias, hoy);

  // Copia al día de lo guardado, para encadenar cambios sin efectos dentro de setState.
  const datosRef = useRef(datos);
  const actualizar = useCallback((cambio: (d: Datos) => Datos) => {
    const sig = cambio(datosRef.current);
    datosRef.current = sig;
    setDatos(sig);
    setErrorGuardar(!guardarDatos(sig));
  }, []);

  // La flor se abre una sola vez por día, aunque desmarque y vuelva a marcar el quinto logro.
  const yaCelebroHoy = (datos.celebrados ?? []).includes(claveHoy);
  const tocaCelebrar = (sumados: number) => !yaCelebroHoy && cuantos < META_DIARIA && cuantos + sumados >= META_DIARIA;
  const conCelebracion = (d: Datos, celebra: boolean): Datos =>
    celebra ? { ...d, celebrados: [...(d.celebrados ?? []), claveHoy] } : d;

  const toggle = (id: string) => {
    const yaEstaba = marcadosHoy.includes(id);
    const celebra = !yaEstaba && tocaCelebrar(1);
    if (celebra) setCelebrar(true);
    if (!yaEstaba && 'vibrate' in navigator) navigator.vibrate?.(12);
    actualizar((d) => {
      const lista = d.dias[claveHoy] ?? [];
      const sig = lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id];
      return conCelebracion({ ...d, dias: { ...d.dias, [claveHoy]: sig } }, celebra);
    });
  };

  const textoNuevo = nuevo.trim();
  const agregarPropio = () => {
    if (!textoNuevo) {
      setFaltaTexto(true);
      campoRef.current?.focus();
      return;
    }
    const id = `p-${Date.now()}`;
    const celebra = tocaCelebrar(1);
    if (celebra) setCelebrar(true);
    actualizar((d) =>
      conCelebracion(
        {
          ...d,
          propios: [...d.propios, { id, texto: textoNuevo.slice(0, LARGO_MAXIMO_LOGRO) }],
          dias: { ...d.dias, [claveHoy]: [...(d.dias[claveHoy] ?? []), id] },
        },
        celebra,
      ),
    );
    setNuevo('');
    setFaltaTexto(false);
    setHojaAbierta(false);
  };

  const marcarOculto = (id: string, oculto: boolean) =>
    actualizar((d) => ({ ...d, propios: d.propios.map((p) => (p.id === id ? { ...p, oculto } : p)) }));
  const ocultarPropio = (id: string, texto: string) => {
    marcarOculto(id, true);
    setQuitado({ id, texto });
  };
  // El aviso "Deshacer" dura 5 segundos.
  useEffect(() => {
    if (!quitado) return;
    const t = window.setTimeout(() => setQuitado(null), 5000);
    return () => window.clearTimeout(t);
  }, [quitado]);

  const borrarTodo = () => {
    actualizar(() => DATOS_VACIOS);
    setVista('hoy');
  };

  const cambiarVista = (v: Vista) => {
    setVista(v);
    window.history.replaceState(null, '', v === 'hoy' ? window.location.pathname : `#${v}`);
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    if (hojaAbierta) campoRef.current?.focus();
  }, [hojaAbierta]);

  const propiosVisibles = datos.propios.filter((p) => !p.oculto || marcadosHoy.includes(p.id));
  const entrada = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, ease: EASE, delay: i * 0.07 },
        };

  return (
    <div className="app-fondo flex min-h-dvh flex-col">
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 pb-32">
        {!enLinea && (
          <p className="mb-4 flex items-center gap-2 rounded-[var(--radius-card)] bg-[var(--surface-2)] px-4 py-3 text-[0.8125rem] font-medium text-[var(--text-secondary)]">
            <WifiOff className="size-4 shrink-0" aria-hidden="true" />
            Estás sin internet. Tu medidor funciona igual y guarda tus logros.
          </p>
        )}
        {errorGuardar && (
          <p role="alert" className="mb-4 rounded-[var(--radius-card)] border border-[var(--error)] bg-[var(--surface)] px-4 py-3 text-[0.8125rem] font-medium text-[var(--error)]">
            No pudimos guardar en este celular. Si estás en una ventana privada, abre la app en una
            ventana normal para que tus logros no se pierdan.
          </p>
        )}

        <AnimatePresence mode="wait">
          {vista === 'hoy' && (
            <motion.div key="hoy" exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.15 }}>
              {/* Encabezado */}
              <div className="relative -mx-4 -mt-6 h-[5rem] overflow-hidden" aria-hidden="true">
                <Image
                  src="/img/lia-respira.webp"
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 448px) 100vw, 448px"
                  className="object-cover object-[50%_4%]"
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_30%,color-mix(in_oklab,var(--bg)_70%,transparent)_70%,var(--bg)_100%)]" />
              </div>
              <motion.header className="relative -mt-8 flex items-end justify-between gap-4" {...entrada(0)}>
                <div className="min-w-0">
                  <p className="text-[0.8125rem] font-bold tracking-[0.14em] text-[var(--brand-plum)] uppercase">
                    Mi Medidor de{' '}
                    <span className="font-[family-name:var(--font-script)] text-[1.25rem] tracking-normal normal-case text-[var(--brand-plum)]">
                      Merecer
                    </span>
                  </p>
                  <h1 className="mt-1 font-[family-name:var(--font-display)] text-[1.25rem] leading-tight font-semibold text-[var(--text-secondary)] first-letter:uppercase">
                    {fechaLarga(hoy)}
                  </h1>
                </div>
                {racha > 0 && (
                  <button
                    type="button"
                    onClick={() => cambiarVista('semana')}
                    className="mb-1 flex min-h-12 shrink-0 items-center gap-1 rounded-full border border-[var(--border-sand)] bg-[var(--surface)] px-4 text-[1rem] font-bold text-[var(--brand-plum)] shadow-[0_2px_0_var(--sand-deep),var(--luz)] transition-transform duration-100 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)]"
                  >
                    <Flower2 className="size-4 text-[var(--lav)]" aria-hidden="true" />
                    {racha} {racha === 1 ? 'día' : 'días'}
                    <span className="sr-only"> seguidos con algún logro. Ver mi semana</span>
                  </button>
                )}
              </motion.header>

              {/* El medidor */}
              <motion.section aria-label="Tu medidor de hoy" className="mt-4" {...entrada(1)}>
                <div className="flex items-center gap-4">
                <div className="shrink-0">
                  <Anillo logros={cuantos} />
                </div>
                <div className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-[1.25rem] font-bold text-[var(--text-primary)]">
                  {frasePorNivel(cuantos)}
                </p>
                <p aria-live="polite" className="mt-1 text-[1rem] leading-snug text-balance text-[var(--text-secondary)]">
                  {cuantos >= META_DIARIA
                    ? 'Todo lo que sumes ahora es extra. Ya cuidaste de ti.'
                    : `Marca ${META_DIARIA - cuantos} ${META_DIARIA - cuantos === 1 ? 'logro más' : 'logros más'} para llenar tu medidor.`}
                </p>
                </div>
                </div>
              </motion.section>

              {/* Lía: lo de ayer cambia lo de hoy */}
              <motion.section
                aria-label="Mensaje de Lía"
                className="borde-degrade mt-4 flex gap-3 rounded-[var(--radius-card)] p-4 shadow-[var(--elev-1)]"
                {...entrada(2)}
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-full border-2 border-[var(--surface)] shadow-[var(--elev-1)]">
                  <Image src="/img/lia-esperanza.webp" alt="Lía" fill sizes="48px" className="object-cover object-[50%_14%]" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.8125rem] font-bold text-[var(--text-tertiary)]">Lía te dice</p>
                  <p className="font-[family-name:var(--font-display)] text-[1.25rem] leading-snug font-bold text-[var(--brand-plum)] italic">
                    {mensaje.titulo}
                  </p>
                  <p className="mt-1 text-[1rem] leading-relaxed text-[var(--text-secondary)]">{mensaje.texto}</p>
                  {mensaje.logroId &&
                    (marcadosHoy.includes(mensaje.logroId) ? (
                      <p className="mt-3 flex min-h-12 items-center gap-2 text-[1rem] font-bold text-[var(--olive)]">
                        <Check className="size-4" strokeWidth={3} aria-hidden="true" />
                        Ya lo marcaste hoy
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => toggle(mensaje.logroId!)}
                        className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full border border-[var(--border-sand)] bg-[var(--surface)] px-4 text-[1rem] font-bold text-[var(--brand-plum)] shadow-[0_2px_0_var(--sand-deep),var(--luz)] transition-transform duration-100 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)]"
                      >
                        <Plus className="size-4" aria-hidden="true" />
                        Marcarlo hoy
                      </button>
                    ))}
                </div>
              </motion.section>

              {/* Logros por grupo */}
              {GRUPOS.map((g, gi) => {
                const Icono = ICONO_GRUPO[g.id];
                return (
                  <motion.section key={g.id} aria-labelledby={`grupo-${g.id}`} className="mt-8" {...entrada(3 + gi)}>
                    <div className="mb-3 flex items-center gap-3">
                      <span className="gota" aria-hidden="true">
                        <Icono className="size-5" />
                      </span>
                      <div>
                        <h2 id={`grupo-${g.id}`} className="font-[family-name:var(--font-display)] text-[1.25rem] leading-tight font-bold text-[var(--text-primary)]">
                          {g.titulo}
                        </h2>
                        <p className="text-[0.8125rem] text-[var(--text-tertiary)]">{g.sub}</p>
                      </div>
                    </div>
                    <ul className="flex flex-col gap-3">
                      {LOGROS.filter((l) => l.grupo === g.id)
                        .filter((l, i) => abiertos.includes(g.id) || i < 3 || marcadosHoy.includes(l.id))
                        .map((l) => (
                          <LogroBoton key={l.id} texto={l.texto} hecho={marcadosHoy.includes(l.id)} onToggle={() => toggle(l.id)} />
                        ))}
                    </ul>
                    {(() => {
                      const ocultos = LOGROS.filter((l) => l.grupo === g.id).filter(
                        (l, i) => !(i < 3 || marcadosHoy.includes(l.id)),
                      ).length;
                      if (ocultos === 0) return null;
                      const abierto = abiertos.includes(g.id);
                      return (
                        <button
                          type="button"
                          aria-expanded={abierto}
                          onClick={() =>
                            setAbiertos((a) => (abierto ? a.filter((x) => x !== g.id) : [...a, g.id]))
                          }
                          className="mt-2 flex min-h-12 w-full items-center justify-center gap-1 rounded-full text-[1rem] font-semibold text-[var(--brand-plum)] focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
                        >
                          <ChevronDown className={`size-4 transition-transform duration-200 ${abierto ? 'rotate-180' : ''}`} aria-hidden="true" />
                          {abierto ? 'Ver menos' : `Ver ${ocultos} más`}
                        </button>
                      );
                    })()}
                  </motion.section>
                );
              })}

              {/* Logros propios + crear uno (vive junto a la lista que crea) */}
              <motion.section aria-labelledby="grupo-propios" className="mt-8" {...entrada(6)}>
                <div className="mb-3 flex items-center gap-3">
                  <span className="gota gota-ambar" aria-hidden="true">
                    <Flower2 className="size-5" />
                  </span>
                  <div>
                    <h2 id="grupo-propios" className="font-[family-name:var(--font-display)] text-[1.25rem] leading-tight font-bold text-[var(--text-primary)]">
                      Mis propios logros
                    </h2>
                    <p className="text-[0.8125rem] text-[var(--text-tertiary)]">Lo que solo tú sabes que te costó</p>
                  </div>
                </div>
                {propiosVisibles.length > 0 && (
                  <ul className="mb-3 flex flex-col gap-3">
                    {propiosVisibles.map((p) => (
                      <LogroBoton
                        key={p.id}
                        texto={p.texto}
                        hecho={marcadosHoy.includes(p.id)}
                        onToggle={() => toggle(p.id)}
                        extra={
                          !p.oculto && (
                            <button
                              type="button"
                              onClick={() => ocultarPropio(p.id, p.texto)}
                              aria-label={`Quitar «${p.texto}» de mi lista`}
                              className="absolute top-1/2 right-2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full text-[var(--text-tertiary)] transition-colors duration-150 hover:bg-[var(--surface-2)] focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
                            >
                              <X className="size-4" aria-hidden="true" />
                            </button>
                          )
                        }
                      />
                    ))}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => setHojaAbierta(true)}
                  className="flex min-h-14 w-full items-center justify-center gap-2 rounded-full border border-dashed border-[var(--sand-deep)] bg-[var(--surface)] text-[1rem] font-semibold text-[var(--brand-plum)] transition-transform duration-100 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)]"
                >
                  <Plus className="size-5" aria-hidden="true" />
                  Agregar mi propio logro
                </button>
              </motion.section>

              <p className="mt-8 text-center text-[0.8125rem] leading-relaxed text-[var(--text-tertiary)]">
                Tus logros se guardan solo en este celular.
              </p>
            </motion.div>
          )}

          {vista === 'semana' && (
            <motion.div key="semana" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.2 }}>
              <Semana datos={datos} hoy={hoy} irAHoy={() => cambiarVista('hoy')} />
            </motion.div>
          )}

          {vista === 'llevala' && (
            <motion.div key="llevala" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.2 }}>
              <Llevala onVerPresentacion={() => setPresentacion(true)} onBorrarTodo={borrarTodo} hayDatos={Object.keys(datos.dias).length > 0 || datos.propios.length > 0} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Presentacion abierta={presentacion} onCerrar={cerrarPresentacion} />

      {/* Aviso para deshacer al quitar un logro propio */}
      <AnimatePresence>
        {quitado && (
          <motion.div
            role="status"
            className="fixed inset-x-4 bottom-24 z-40 mx-auto flex max-w-md items-center justify-between gap-3 rounded-[var(--radius-card)] bg-[var(--brand-plum)] py-2 pr-2 pl-4 text-[1rem] text-[var(--surface)] shadow-[var(--elev-2)]"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            <span className="min-w-0 truncate">Quitaste «{quitado.texto}» de tu lista</span>
            <button
              type="button"
              onClick={() => {
                marcarOculto(quitado.id, false);
                setQuitado(null);
              }}
              className="min-h-12 shrink-0 rounded-full px-4 font-bold text-[var(--accent-on-dark)] focus-visible:outline-2 focus-visible:outline-[var(--surface)]"
            >
              Deshacer
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navegación al fondo */}
      <nav
        aria-label="Secciones"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-sand)] bg-[color-mix(in_oklab,var(--surface)_92%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      >
        <ul className="mx-auto flex max-w-md justify-around px-4 py-2">
          {VISTAS.map(({ id, etiqueta, Icono }) => {
            const activa = vista === id;
            return (
              <li key={id} className="flex-1">
                <button
                  type="button"
                  onClick={() => cambiarVista(id)}
                  aria-current={activa ? 'page' : undefined}
                  className="flex min-h-14 w-full flex-col items-center justify-center gap-1 rounded-[var(--radius-card)] text-[0.8125rem] font-semibold transition-transform duration-100 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
                >
                  <span
                    className={`flex h-8 w-16 items-center justify-center rounded-full transition-colors duration-200 ${
                      activa
                        ? 'bg-[var(--lav-soft)] text-[var(--brand-plum)] shadow-[0_2px_0_var(--lav-deep),var(--luz)]'
                        : 'text-[var(--text-tertiary)]'
                    }`}
                  >
                    <Icono className="size-5" strokeWidth={activa ? 2.4 : 2} aria-hidden="true" />
                  </span>
                  <span className={activa ? 'text-[var(--brand-plum)]' : 'text-[var(--text-tertiary)]'}>{etiqueta}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Agregar logro propio */}
      <Hoja abierta={hojaAbierta} onCerrar={() => setHojaAbierta(false)} titulo="Agregar mi propio logro">
        <h2 className="font-[family-name:var(--font-display)] text-[1.25rem] font-bold text-[var(--text-primary)]">
          ¿Qué lograste hoy?
        </h2>
        <p className="mt-1 text-[1rem] text-[var(--text-secondary)]">
          Algo pequeño también cuenta. Quedará en tu lista para los próximos días.
        </p>
        <form
          className="mt-4"
          onSubmit={(e) => {
            e.preventDefault();
            agregarPropio();
          }}
        >
          <label htmlFor="logro-nuevo" className="sr-only">
            Tu logro
          </label>
          <input
            ref={campoRef}
            id="logro-nuevo"
            className="campo-3d text-[1rem]"
            placeholder="Ej.: Salí a caminar 10 minutos"
            maxLength={LARGO_MAXIMO_LOGRO}
            value={nuevo}
            onChange={(e) => {
              setNuevo(e.target.value);
              if (faltaTexto) setFaltaTexto(false);
            }}
            autoComplete="off"
            aria-invalid={faltaTexto}
            aria-describedby={faltaTexto ? 'logro-falta' : undefined}
          />
          {faltaTexto && (
            <p id="logro-falta" role="alert" className="mt-2 text-[0.8125rem] font-semibold text-[var(--error)]">
              Escribe tu logro para sumarlo. Algo pequeño también vale.
            </p>
          )}
          <p className="mt-2 text-right text-[0.8125rem] text-[var(--text-tertiary)] tabular-nums">
            {nuevo.length}/{LARGO_MAXIMO_LOGRO}
          </p>
          <button type="submit" className="btn-3d mt-3">
            Sumar a mi medidor
          </button>
          <button
            type="button"
            className="btn-suave mt-2"
            onClick={() => {
              setHojaAbierta(false);
              setFaltaTexto(false);
            }}
          >
            Ahora no
          </button>
        </form>
      </Hoja>

      {/* Celebración: el medidor se llenó (flor que se abre, no confeti) */}
      <Hoja abierta={celebrar} onCerrar={() => setCelebrar(false)} titulo="Llenaste tu medidor">
        <div className="text-center">
          <div className="relative -mx-6 -mt-6 h-[13rem] overflow-hidden rounded-t-[var(--radius-card)]">
            <Image src="/img/lia-libre.webp" alt="Lía bailando feliz en un campo de lavanda" fill sizes="448px" className="object-cover object-[50%_30%]" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,var(--surface)_100%)]" />
          </div>
          <Lavanda className="mx-auto -mt-8 h-16 w-6" crece retraso={0.2} />
          <p className="mt-2 font-[family-name:var(--font-script)] text-[2.5rem] leading-none text-[var(--brand-plum)]">
            Hoy mereciste
          </p>
          <p className="mt-3 text-[1rem] leading-relaxed text-[var(--text-secondary)]">
            Llenaste tu medidor. No por hacer más por los demás, sino porque hoy también te
            tuviste en cuenta a ti.
          </p>
          <button type="button" className="btn-3d mt-6" onClick={() => setCelebrar(false)}>
            Gracias, Lía
          </button>
        </div>
      </Hoja>
    </div>
  );
}
