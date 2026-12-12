'use client';

// "Mi Refugio" — la app de suscripción. Cuatro secciones, una misión cada una:
// Hoy = la carta de Lía + cómo llegas + tu paso · Mi ruta = los 21 pasos de las 3 R ·
// Mi muro = una flor por cada día que vuelves · Yo = tus datos y ajustes.
// Composición aprobada por la dueña: docs/revisiones/app-combinada.png (contrato).

import { useCallback, useEffect, useRef, useState } from 'react';
import { track, trackUnaVezAlDia } from '@/lib/medir';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRouter } from 'next/navigation';
import { Flower, Home, Map, UserRound, WifiOff, type LucideIcon } from 'lucide-react';
import { CLAVE_BIENVENIDA, leerRespuestas, type AnimoId, type Respuestas } from '../onboarding/contenido';
import { claveDia } from '../../medidor/contenido';
import {
  cartaQueLlego,
  cartaSellada,
  cartasLeidas,
  claveDe,
  esFlor,
  fechaDeApertura,
  guardarDatos,
  leerDatos,
  mezclarDatos,
  normalizar,
  pasoPorNumero,
  type Datos,
} from './datos';
import { CartaVista, type AccionesCarta } from './CartaVista';
import { borrarNube, cerrarSesion, leerNube, subirNube, type Usuario } from './nube';
import { Hoy } from './Hoy';
import { Ruta } from './Ruta';
import { Muro } from './Muro';
import { Yo } from './Yo';
import { PasoVista } from './PasoVista';
import { Suelta } from './Suelta';
import { Celebracion } from './Celebracion';
import { PermisoVista } from './PermisoVista';
import { buscarPermiso, permisoDeHoy, type PermisoDeHoy } from './permisos';
import { nombreVisible } from '../onboarding/contenido';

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

/** Guarda la bienvenida en el celular (mismo formato que el onboarding). */
function guardarBienvenidaLocal(r: Respuestas): boolean {
  try {
    const crudo = window.localStorage.getItem(CLAVE_BIENVENIDA);
    const g = crudo ? (JSON.parse(crudo) as Record<string, unknown>) : {};
    window.localStorage.setItem(CLAVE_BIENVENIDA, JSON.stringify({ ...g, r }));
    return true;
  } catch {
    return false;
  }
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

export function Refugio({ usuario }: { usuario: Usuario }) {
  const reduce = useReducedMotion();
  const hoy = useHoy();
  const enLinea = useEnLinea();
  const [respuestas, setRespuestas] = useState<Respuestas | null>(leerRespuestas);
  const router = useRouter();
  const clave = claveDe(usuario.id);
  const [datos, setDatos] = useState<Datos>(() => leerDatos(hoy, clave));
  const [errorGuardar, setErrorGuardar] = useState(false);
  const [vista, setVista] = useState<Vista>(vistaDeLaDireccion);
  const [pasoAbierto, setPasoAbierto] = useState<number | null>(null);
  const [suelta, setSuelta] = useState(false);
  const [verPermiso, setVerPermiso] = useState(false);
  const [verCarta, setVerCarta] = useState(false);
  const [celebrar, setCelebrar] = useState<number | null>(null);

  const datosRef = useRef(datos);

  // ── Copia en la cuenta: el celular guarda primero; la nube recibe la copia poco después ──
  const sincronizado = useRef(false);
  const pendiente = useRef(false);
  const temporizador = useRef<number | undefined>(undefined);
  const subir = useCallback(async () => {
    if (!sincronizado.current) return;
    pendiente.current = !(await subirNube(usuario.id, datosRef.current));
  }, [usuario.id]);
  const programarSubida = useCallback(() => {
    pendiente.current = true;
    window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(subir, 800);
  }, [subir]);

  // Al abrir: junta lo del celular con lo de la cuenta (nada se pierde) y deja ambos iguales.
  useEffect(() => {
    let vivo = true;
    leerNube(usuario.id)
      .then(async (nube) => {
        if (!vivo) return;
        const remota = nube?.datos ? normalizar(nube.datos, new Date()) : null;
        const unidos = remota ? mezclarDatos(datosRef.current, remota) : datosRef.current;
        datosRef.current = unidos;
        setDatos(unidos);
        guardarDatos(unidos, clave);
        let bienvenida: Respuestas | undefined;
        if (nube?.bienvenida) {
          guardarBienvenidaLocal(nube.bienvenida);
          setRespuestas(leerRespuestas() ?? nube.bienvenida);
        } else {
          bienvenida = leerRespuestas() ?? undefined;
        }
        sincronizado.current = true;
        pendiente.current = !(await subirNube(usuario.id, unidos, bienvenida));
      })
      .catch(() => {
        // Sin conexión al abrir: sigue con lo del celular y reintenta al volver la conexión.
        pendiente.current = true;
      });
    return () => {
      vivo = false;
    };
  }, [usuario.id, clave]);

  // Si quedó algo sin subir, se reintenta al volver internet o al salir de la app.
  useEffect(() => {
    const reintentar = () => {
      if (!pendiente.current) return;
      if (!sincronizado.current) {
        leerNube(usuario.id)
          .then((nube) => {
            const remota = nube?.datos ? normalizar(nube.datos, new Date()) : null;
            const unidos = remota ? mezclarDatos(datosRef.current, remota) : datosRef.current;
            datosRef.current = unidos;
            setDatos(unidos);
            guardarDatos(unidos, clave);
            sincronizado.current = true;
            return subir();
          })
          .catch(() => undefined);
        return;
      }
      void subir();
    };
    const alOcultar = () => {
      if (document.visibilityState === 'hidden') reintentar();
    };
    window.addEventListener('online', reintentar);
    document.addEventListener('visibilitychange', alOcultar);
    return () => {
      window.removeEventListener('online', reintentar);
      document.removeEventListener('visibilitychange', alOcultar);
    };
  }, [usuario.id, clave, subir]);

  const actualizar = useCallback(
    (cambio: (d: Datos) => Datos) => {
      const sig = cambio(datosRef.current);
      datosRef.current = sig;
      setDatos(sig);
      setErrorGuardar(!guardarDatos(sig, clave));
      programarSubida();
    },
    [clave, programarSubida],
  );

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

  // Un día activo por dispositivo: base de la retención (36).
  useEffect(() => {
    trackUnaVezAlDia('sesion_iniciada');
  }, [claveHoy]);

  // Tocar el ánimo ya elegido lo quita (se equivocó de botón).
  const elegirAnimo = (animo: AnimoId) =>
    actualizar((d) => {
      const dia = { ...d.dias[claveHoy] };
      if (dia.animo === animo) delete dia.animo;
      else dia.animo = animo;
      return { ...d, dias: { ...d.dias, [claveHoy]: dia } };
    });

  const completarPaso = (n: number) => {
    if (!datos.hechos[n]) track('paso_completado', { paso: n });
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

  // ── Tu permiso de hoy ──
  const permiso = permisoDeHoy(datos, hoy, respuestas);
  const fijarHoy = (d: Datos, id: string, extra: { dicho?: boolean } = {}): Datos => ({
    ...d,
    dias: { ...d.dias, [claveHoy]: { ...d.dias[claveHoy], permiso: id, ...extra } },
  });
  const guardadosIds = datos.guardados ?? [];
  const propiosIds = (datos.propios ?? []).map((p) => p.id);
  const todosPermisos: PermisoDeHoy[] = [...propiosIds.slice().reverse(), ...guardadosIds.filter((id) => !propiosIds.includes(id)).reverse()]
    .map((id) => buscarPermiso(id, datos.propios ?? []))
    .filter((x): x is PermisoDeHoy => !!x);
  const accionesPermiso = {
    onDecir: () => actualizar((d) => fijarHoy(d, permiso.id, { dicho: true })),
    onDeshacerDicho: () => actualizar((d) => ({ ...d, dias: { ...d.dias, [claveHoy]: { ...d.dias[claveHoy], dicho: undefined } } })),
    onGuardar: (id: string) =>
      actualizar((d) => {
        const g = d.guardados ?? [];
        const guardados = g.includes(id) ? g.filter((x) => x !== id) : [...g, id];
        return id === permiso.id ? { ...fijarHoy(d, id), guardados } : { ...d, guardados };
      }),
    onEscribir: (texto: string) => {
      const id = `m${Date.now().toString(36)}`;
      actualizar((d) => ({ ...fijarHoy(d, id), propios: [...(d.propios ?? []), { id, texto, dia: claveHoy }] }));
    },
    onBorrarPropio: (id: string) =>
      actualizar((d) => {
        const previo = d.dias[claveHoy] ?? {};
        const hoyReg = previo.permiso === id ? { ...previo, permiso: undefined, dicho: undefined } : previo;
        return { ...d, propios: (d.propios ?? []).filter((p) => p.id !== id), dias: { ...d.dias, [claveHoy]: hoyReg } };
      }),
    onRecuperarPropio: (p: PermisoDeHoy) =>
      actualizar((d) =>
        (d.propios ?? []).some((x) => x.id === p.id) ? d : { ...d, propios: [...(d.propios ?? []), { id: p.id, texto: p.frase, dia: claveHoy }] },
      ),
  };

  const cambiarNombre = (nombre: string) => {
    const r = { ...(respuestas ?? leerRespuestas() ?? { nombre: '', dolor: null, dolorPropio: '', intento: null, animo: null, momento: null, practicaHecha: false }), nombre };
    setRespuestas(r);
    if (!guardarBienvenidaLocal(r)) setErrorGuardar(true);
    void subirNube(usuario.id, datosRef.current, r);
  };

  const borrarTodo = () => {
    try {
      window.localStorage.removeItem(clave);
    } catch {
      // Si no se puede borrar del celular, igual se limpia la pantalla.
    }
    const vacio = { inicio: claveHoy, hechos: {}, dias: {} };
    datosRef.current = vacio;
    setDatos(vacio);
    window.clearTimeout(temporizador.current);
    void borrarNube(usuario.id).then((ok) => {
      if (!ok) programarSubida();
    });
    cambiarVista('hoy');
  };

  const salir = async () => {
    if (pendiente.current) await subir();
    await cerrarSesion();
    router.replace('/app/entrar');
  };

  const paso = pasoAbierto ? pasoPorNumero(pasoAbierto) : undefined;

  // ── Carta para la tú de dentro de 3 meses ──
  const sellada = cartaSellada(datos, hoy);
  const llego = cartaQueLlego(datos, hoy);
  const leidas = cartasLeidas(datos);
  const accionesCarta: AccionesCarta = {
    onSellar: (texto) => {
      const id = `c${Date.now().toString(36)}`;
      actualizar((d) => ({
        ...d,
        cartas: [...(d.cartas ?? []), { id, texto, escrita: claveHoy, abre: claveDia(fechaDeApertura(hoy)) }],
      }));
    },
    onCorregir: (id, texto) =>
      actualizar((d) => ({ ...d, cartas: (d.cartas ?? []).map((c) => (c.id === id && !c.leida ? { ...c, texto } : c)) })),
    onLeer: (id) =>
      actualizar((d) => ({ ...d, cartas: (d.cartas ?? []).map((c) => (c.id === id && !c.leida ? { ...c, leida: claveHoy } : c)) })),
  };
  const estadoCarta = { sellada, llego, leidas: leidas.length };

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
                permisoDicho={!!datos.dias[claveHoy]?.dicho}
                onPermiso={() => setVerPermiso(true)}
                cartaLlego={!!llego}
                onCarta={() => setVerCarta(true)}
                />
            )}
            {vista === 'ruta' && <Ruta datos={datos} hoy={hoy} onAbrirPaso={setPasoAbierto} />}
            {vista === 'muro' && <Muro datos={datos} hoy={hoy} />}
            {vista === 'yo' && (
              <Yo
                datos={datos}
                hoy={hoy}
                respuestas={respuestas}
                email={usuario.email}
                onNombre={cambiarNombre}
                carta={estadoCarta}
                onCarta={() => setVerCarta(true)}
                onBorrarTodo={borrarTodo}
                onCerrarSesion={salir}
              />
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
      <PermisoVista
        abierta={verPermiso}
        onCerrar={() => setVerPermiso(false)}
        permiso={permiso}
        nombre={respuestas ? nombreVisible(respuestas) : 'tú'}
        dicho={!!datos.dias[claveHoy]?.dicho}
        guardados={guardadosIds}
        todos={todosPermisos}
        acciones={accionesPermiso}
      />
      <CartaVista
        abierta={verCarta}
        onCerrar={() => setVerCarta(false)}
        hoy={hoy}
        sellada={sellada}
        llego={llego}
        leidas={leidas}
        caminadoDesde={(dia) => ({
          pasos: Object.values(datos.hechos).filter((k) => k >= dia).length,
          flores: Object.entries(datos.dias).filter(([k, reg]) => k >= dia && esFlor(reg)).length,
        })}
        acciones={accionesCarta}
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
