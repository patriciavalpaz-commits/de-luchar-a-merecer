'use client';

// "Mi Refugio" — la app de suscripción. Cuatro secciones, una misión cada una:
// Hoy = la carta de Lía + cómo llegas + tu paso · Mi ruta = los 21 pasos de las 3 R ·
// Mi muro = una flor por cada día que vuelves · Yo = tus datos y ajustes.
// Composición aprobada por la dueña: docs/revisiones/app-combinada.png (contrato).

import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Flower, Home, Map, UserRound, WifiOff, type LucideIcon } from 'lucide-react';
import { leerRespuestas, type AnimoId, type Respuestas } from '../onboarding/contenido';
import { claveDia } from '../../medidor/contenido';
import { CLAVE_REFUGIO, guardarDatos, leerDatos, pasoPorNumero, type Datos } from './datos';
import { Hoy } from './Hoy';
import { Ruta } from './Ruta';
import { Muro } from './Muro';
import { Yo } from './Yo';
import { PasoVista } from './PasoVista';
import { Suelta } from './Suelta';
import { Celebracion } from './Celebracion';

export const EASE = [0.16, 1, 0.3, 1] as const;

type Vista = 'hoy' | 'ruta' | 'muro' | 'yo';

const VISTAS: { id: Vista; etiqueta: string; Icono: LucideIcon }[] = [
  { id: 'hoy', etiqueta: 'Hoy', Icono: Home },
  { id: 'ruta', etiqueta: 'Mi ruta', Icono: Map },
  { id: 'muro', etiqueta: 'Mi muro', Icono: Flower },
  { id: 'yo', etiqueta: 'Yo', Icono: UserRound },
];

function vistaDeLaDireccion(): Vista {
  const h = window.location.hash.replace('#', '');
  return h === 'ruta' || h === 'muro' || h === 'yo' ? h : 'hoy';
}

/** Fecha de hoy que se actualiza sola al pasar la medianoche. */
function useHoy(): Date {
  const [hoy, setHoy] = useState(() => new Date());
  useEffect(() => {
    const revisar = () => {
      const ahora = new Date();
      if (claveDia(ahora) !== claveDia(hoy)) setHoy(ahora);
    };
    const t = window.setInterval(revisar, 60_000);
    document.addEventListener('visibilitychange', revisar);
    return () => {
      window.clearInterval(t);
      document.removeEventListener('visibilitychange', revisar);
    };
  }, [hoy]);
  return hoy;
}

function useEnLinea(): boolean {
  const [enLinea, setEnLinea] = useState(() => navigator.onLine);
  useEffect(() => {
    const si = () => setEnLinea(true);
    const no = () => setEnLinea(false);
    window.addEventListener('online', si);
    window.addEventListener('offline', no);
    return () => {
      window.removeEventListener('online', si);
      window.removeEventListener('offline', no);
    };
  }, []);
  return enLinea;
}

export function Refugio() {
  const reduce = useReducedMotion();
  const hoy = useHoy();
  const enLinea = useEnLinea();
  const [respuestas, setRespuestas] = useState<Respuestas | null>(leerRespuestas);
  const [datos, setDatos] = useState<Datos>(() => leerDatos(hoy));
  const [errorGuardar, setErrorGuardar] = useState(false);
  const [vista, setVista] = useState<Vista>(vistaDeLaDireccion);
  const [pasoAbierto, setPasoAbierto] = useState<number | null>(null);
  const [suelta, setSuelta] = useState(false);
  const [celebrar, setCelebrar] = useState<number | null>(null);

  const datosRef = useRef(datos);
  const actualizar = useCallback((cambio: (d: Datos) => Datos) => {
    const sig = cambio(datosRef.current);
    datosRef.current = sig;
    setDatos(sig);
    setErrorGuardar(!guardarDatos(sig));
  }, []);

  useEffect(() => {
    const alCambiar = () => setVista(vistaDeLaDireccion());
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);

  const cambiarVista = (v: Vista) => {
    setVista(v);
    window.history.replaceState(null, '', v === 'hoy' ? window.location.pathname : `#${v}`);
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  const claveHoy = claveDia(hoy);

  const elegirAnimo = (animo: AnimoId) =>
    actualizar((d) => ({ ...d, dias: { ...d.dias, [claveHoy]: { ...d.dias[claveHoy], animo } } }));

  const completarPaso = (n: number) => {
    actualizar((d) => ({
      ...d,
      hechos: d.hechos[n] ? d.hechos : { ...d.hechos, [n]: claveHoy },
      dias: { ...d.dias, [claveHoy]: { ...d.dias[claveHoy], paso: d.dias[claveHoy]?.paso ?? n } },
    }));
    setPasoAbierto(null);
    setCelebrar(n);
  };

  // Deshacer un paso marcado sin querer: solo si se marcó hoy (lo de días anteriores no se toca).
  const deshacerPaso = (n: number) => {
    actualizar((d) => {
      if (d.hechos[n] !== claveHoy) return d;
      const hechos = { ...d.hechos };
      delete hechos[n];
      const hoyReg = { ...d.dias[claveHoy] };
      if (hoyReg.paso === n) delete hoyReg.paso;
      return { ...d, hechos, dias: { ...d.dias, [claveHoy]: hoyReg } };
    });
    setCelebrar(null);
    setPasoAbierto(n);
  };

  const terminarSuelta = () => {
    actualizar((d) => ({ ...d, dias: { ...d.dias, [claveHoy]: { ...d.dias[claveHoy], suelta: true } } }));
  };

  const cambiarNombre = (nombre: string) => {
    const r = { ...(respuestas ?? leerRespuestas() ?? { nombre: '', dolor: null, dolorPropio: '', intento: null, animo: null, momento: null, practicaHecha: false }), nombre };
    setRespuestas(r);
    try {
      const crudo = window.localStorage.getItem('dlam:bienvenida:v1');
      const g = crudo ? (JSON.parse(crudo) as Record<string, unknown>) : {};
      window.localStorage.setItem('dlam:bienvenida:v1', JSON.stringify({ ...g, r }));
    } catch {
      setErrorGuardar(true);
    }
  };

  const borrarTodo = () => {
    try {
      window.localStorage.removeItem(CLAVE_REFUGIO);
    } catch {
      // Si no se puede borrar del celular, igual se limpia la pantalla.
    }
    const vacio = { inicio: claveHoy, hechos: {}, dias: {} };
    datosRef.current = vacio;
    setDatos(vacio);
    cambiarVista('hoy');
  };

  const paso = pasoAbierto ? pasoPorNumero(pasoAbierto) : undefined;

  return (
    <div className="app-fondo flex min-h-dvh flex-col">
      <main className="mx-auto w-full max-w-md flex-1 px-4 pt-6 pb-32">
        {!enLinea && (
          <p className="mb-4 flex items-center gap-2 rounded-[var(--radius-card)] bg-[var(--surface-2)] px-4 py-3 text-[0.8125rem] font-medium text-[var(--text-secondary)]">
            <WifiOff className="size-4 shrink-0" aria-hidden="true" />
            Estás sin internet. Tu refugio funciona igual y guarda lo que hagas.
          </p>
        )}
        {errorGuardar && (
          <p role="alert" className="mb-4 rounded-[var(--radius-card)] border border-[var(--error)] bg-[var(--surface)] px-4 py-3 text-[0.8125rem] font-medium text-[var(--error)]">
            No pudimos guardar en este celular. Si estás en una ventana privada, ábrela en una ventana
            normal para no perder tu avance.
          </p>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={vista}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
          >
            {vista === 'hoy' && (
              <Hoy
                datos={datos}
                hoy={hoy}
                respuestas={respuestas}
                onAnimo={elegirAnimo}
                onAbrirPaso={setPasoAbierto}
                onSuelta={() => setSuelta(true)}
                irA={cambiarVista}
              />
            )}
            {vista === 'ruta' && <Ruta datos={datos} hoy={hoy} onAbrirPaso={setPasoAbierto} />}
            {vista === 'muro' && <Muro datos={datos} hoy={hoy} />}
            {vista === 'yo' && (
              <Yo datos={datos} hoy={hoy} respuestas={respuestas} onNombre={cambiarNombre} onBorrarTodo={borrarTodo} />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <nav
        aria-label="Secciones"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border-sand)] bg-[color-mix(in_oklab,var(--surface)_92%,transparent)] pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
      >
        <ul className="mx-auto flex max-w-md justify-around px-2 py-2">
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
                    className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200 ${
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

      <PasoVista
        paso={paso}
        hecho={paso ? !!datos.hechos[paso.n] : false}
        onCerrar={() => setPasoAbierto(null)}
        onCompletar={completarPaso}
        onDesmarcar={paso && datos.hechos[paso.n] === claveHoy ? deshacerPaso : undefined}
      />
      <Suelta abierta={suelta} onCerrar={() => setSuelta(false)} onTerminar={terminarSuelta} />
      <Celebracion
        paso={celebrar ? pasoPorNumero(celebrar) : undefined}
        datos={datos}
        onCerrar={() => setCelebrar(null)}
        onDeshacer={deshacerPaso}
        onVerMuro={() => {
          setCelebrar(null);
          cambiarVista('muro');
        }}
      />
    </div>
  );
}
