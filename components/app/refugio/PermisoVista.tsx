'use client';

// "Tu permiso de hoy" — una frase para decirse en voz alta, escogida por cómo llega hoy
// (permisos.ts). Tres vistas dentro de la misma capa: el permiso de hoy · mis permisos
// guardados · escribir el mío. Decirlo cuenta como flor del día (el loop de la app).

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, ArrowLeft, Download, Heart, ImageDown, Loader2, Mic, PenLine, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { Capa } from './Capa';
import { Lavanda } from '../onboarding/Lavanda';
import type { PermisoDeHoy } from './permisos';
import { ALTO, ANCHO, generarFondo, guardarFondo } from './fondo';

const EASE = [0.16, 1, 0.3, 1] as const;
const LARGO_MIN = 8;
const LARGO_MAX = 160;
const INICIOS = ['Hoy me permito ', 'Merezco ', 'Ya no tengo que '];

type Vista = 'hoy' | 'mios' | 'escribir' | 'fondo';

/** Entrada escalonada: cada bloque aparece 70 ms después del anterior. */
function useAparece() {
  const reduce = useReducedMotion();
  return (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, ease: EASE, delay: i * 0.07 },
        };
}

export type AccionesPermiso = {
  onDecir: () => void;
  onDeshacerDicho: () => void;
  onGuardar: (id: string) => void;
  onEscribir: (texto: string) => void;
  onBorrarPropio: (id: string) => void;
  onRecuperarPropio: (p: PermisoDeHoy) => void;
};

function TarjetaPermiso({ permiso, brilla, para }: { permiso: PermisoDeHoy; brilla: boolean; para: string }) {
  const reduce = useReducedMotion();
  const aparece = useAparece();
  return (
    <motion.article
      aria-label={permiso.tema}
      className="permiso-carta relative overflow-hidden px-6 pt-6 pb-8 text-center"
      animate={brilla && !reduce ? { scale: [1, 1.02, 1] } : undefined}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <Lavanda
        key={brilla ? 'abre-1' : 'quieta-1'}
        crece={brilla && !reduce}
        className="pointer-events-none absolute -bottom-4 left-1 h-20 w-12 opacity-45"
      />
      <Lavanda
        key={brilla ? 'abre-2' : 'quieta-2'}
        crece={brilla && !reduce}
        retraso={0.12}
        className="pointer-events-none absolute right-3 -bottom-3 h-16 w-10 opacity-45"
      />
      <motion.p {...aparece(1)} className="inline-flex items-center gap-1 rounded-full bg-[color-mix(in_oklab,var(--surface)_70%,transparent)] px-3 py-1 text-[0.8125rem] font-bold tracking-[0.08em] text-[var(--brand-plum)] uppercase">
        <Sparkles className="size-3.5" aria-hidden="true" />
        {permiso.tema}
      </motion.p>
      <motion.p
        key={permiso.id}
        className="mt-4 font-[family-name:var(--font-display)] text-[1.875rem] leading-snug font-semibold text-balance text-[var(--text-primary)]"
        initial={reduce ? false : { opacity: 0, filter: 'blur(6px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.5, ease: EASE, delay: 0.14 }}
      >
        “{permiso.frase}”
      </motion.p>
      <motion.span {...aparece(3)} className="hilo-dorado mx-auto mt-6 block" aria-hidden="true" />
      <motion.p {...aparece(4)} className="mx-auto mt-4 max-w-[17rem] text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
        <strong className="block font-semibold text-[var(--brand-plum)]">{para}</strong>
        {permiso.nota}
      </motion.p>
    </motion.article>
  );
}

function VistaHoy({
  permiso,
  nombre,
  dicho,
  guardado,
  cuantos,
  acciones,
  irA,
}: {
  permiso: PermisoDeHoy;
  nombre: string;
  dicho: boolean;
  guardado: boolean;
  cuantos: number;
  acciones: AccionesPermiso;
  irA: (v: Vista) => void;
}) {
  const reduce = useReducedMotion();
  const aparece = useAparece();
  const [recien, setRecien] = useState(false);
  return (
    <div className={`flex flex-1 flex-col justify-center pt-2 ${dicho ? 'pb-4' : 'pb-16'}`}>
      <TarjetaPermiso
        permiso={permiso}
        brilla={recien}
        para={`${nombre !== 'tú' ? `${nombre}, ${permiso.porque.charAt(0).toLowerCase()}${permiso.porque.slice(1)}` : permiso.porque}.`}
      />

      <motion.div {...aparece(6)} className="mt-6">
      <AnimatePresence mode="wait" initial={false}>
        {dicho ? (
          <motion.div
            key="dicho"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
          >
            <div role="status" className="flex items-center gap-3 rounded-[var(--radius-card)] bg-[var(--lav-soft)] px-4 py-3">
              <span className="flex h-14 w-10 shrink-0 items-end justify-center" aria-hidden="true">
                <Lavanda crece={!reduce} retraso={0.15} className="h-14 w-8" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.875rem] leading-snug text-pretty text-[var(--text-primary)]">
                  <strong className="font-bold">Ya es tuyo.</strong> Repítelo cuando la culpa vuelva. Hoy cuenta como flor.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setRecien(false);
                    acciones.onDeshacerDicho();
                  }}
                  className="-my-2 inline-flex min-h-11 items-center text-[0.8125rem] text-[var(--text-secondary)] underline decoration-dotted underline-offset-4"
                >
                  ¿Fue sin querer? Deshacer
                </button>
              </div>
            </div>
            <button type="button" className="btn-3d mt-4" onClick={() => irA('fondo')}>
              <span className="play" aria-hidden="true">
                <ImageDown className="size-3.5" />
              </span>
              Llévalo de fondo de pantalla
            </button>
          </motion.div>
        ) : (
          <motion.div key="decir" exit={reduce ? undefined : { opacity: 0 }} transition={{ duration: 0.15 }}>
            <p className="text-center text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
              Léelo en voz alta, <strong className="font-semibold text-[var(--text-primary)]">despacio</strong>.
            </p>
            <button
              type="button"
              className="btn-3d mt-4"
              data-foco-inicial
              onClick={() => {
                setRecien(true);
                if (typeof navigator.vibrate === 'function') navigator.vibrate(10);
                acciones.onDecir();
              }}
            >
              <span className="play" aria-hidden="true">
                <Mic className="size-3.5" />
              </span>
              Lo dije en voz alta
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-2 flex items-center justify-center gap-4">
        <button type="button" className="btn-suave w-auto! px-2" aria-pressed={guardado} onClick={() => acciones.onGuardar(permiso.id)}>
          <motion.span
            key={guardado ? 'si' : 'no'}
            className="flex"
            initial={reduce || !guardado ? false : { scale: 0.6 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
          >
            <Heart className={`size-4 ${guardado ? 'fill-[var(--brand-plum)] text-[var(--brand-plum)]' : ''}`} aria-hidden="true" />
          </motion.span>
          {guardado ? 'En favoritos' : 'Favorito'}
        </button>
        <span className="h-6 w-px bg-[var(--border-sand)]" aria-hidden="true" />
        <button type="button" className="btn-suave w-auto! px-2" onClick={() => irA('escribir')}>
          <PenLine className="size-4" aria-hidden="true" />
          Escribir el mío
        </button>
      </div>

      <button
        type="button"
        onClick={() => irA('mios')}
        className="mt-2 flex min-h-12 w-full items-center justify-center gap-2 text-[0.875rem] font-semibold text-[var(--brand-plum)] underline underline-offset-4"
      >
        Mis permisos{cuantos > 0 ? ` · ${cuantos}` : ''}
      </button>
      </motion.div>
    </div>
  );
}

type EstadoFondo = 'creando' | 'lista' | 'error';

function VistaFondo({ permiso, nombre }: { permiso: PermisoDeHoy; nombre: string }) {
  const aparece = useAparece();
  const [estado, setEstado] = useState<EstadoFondo>('creando');
  const [imagen, setImagen] = useState<{ blob: Blob; url: string } | null>(null);
  const [guardando, setGuardando] = useState(false);
  const reduce = useReducedMotion();
  const [aviso, setAviso] = useState<{ tipo: 'ok' | 'error'; texto: string } | null>(null);

  const [intento, setIntento] = useState(0);
  // Hora y fecha reales, solo de muestra en la vista previa (no van en la imagen).
  const [tactil] = useState(() => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches);
  const [ahora] = useState(() => {
    const d = new Date();
    return {
      fecha: d.toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, ''),
      hora: d.toLocaleTimeString('es', { hour: 'numeric', minute: '2-digit' }),
    };
  });

  useEffect(() => {
    let vigente = true;
    generarFondo({ tema: permiso.tema, frase: permiso.frase, nombre: nombre !== 'tú' ? nombre : '' })
      .then((blob) => {
        if (!vigente) return;
        setImagen((antes) => {
          if (antes) URL.revokeObjectURL(antes.url);
          return { blob, url: URL.createObjectURL(blob) };
        });
        setEstado('lista');
      })
      .catch(() => {
        if (vigente) setEstado('error');
      });
    return () => {
      vigente = false;
    };
  }, [permiso.tema, permiso.frase, nombre, intento]);

  const crear = () => {
    setEstado('creando');
    setIntento((n) => n + 1);
  };

  useEffect(() => () => {
    if (imagen) URL.revokeObjectURL(imagen.url);
  }, [imagen]);

  async function guardar() {
    if (!imagen || guardando) return;
    setGuardando(true);
    setAviso(null);
    try {
      const r = await guardarFondo(imagen.blob);
      if (r === 'compartido') setAviso({ tipo: 'ok', texto: 'Lista. Ábrela en tus fotos y elígela como fondo de pantalla.' });
      if (r === 'descargado') setAviso({ tipo: 'ok', texto: 'Quedó en tus descargas. Pásala a tu celular y ponla de fondo.' });
    } catch {
      setAviso({ tipo: 'error', texto: 'No pudimos guardarla. Ábrela con el enlace de abajo y guárdala desde ahí.' });
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col pt-2">
      <motion.h1
        {...aparece(0)}
        className="font-[family-name:var(--font-display)] text-[1.875rem] leading-tight font-bold text-balance text-[var(--text-primary)]"
      >
        Tu permiso, en tu <span className="text-[var(--brand-plum)]">pantalla</span>
      </motion.h1>
      {!aviso && (
        <motion.p {...aparece(1)} className="mt-1 text-[1rem] leading-snug text-[var(--text-secondary)]">
          Para leerlo cada vez que mires la hora.
        </motion.p>
      )}
      <AnimatePresence initial={false}>
        {aviso && (
          <motion.div
            key={aviso.tipo}
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? undefined : { height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className="overflow-hidden"
          >
            <p
              role={aviso.tipo === 'error' ? 'alert' : 'status'}
              className={`mt-2 flex items-center gap-3 rounded-[var(--radius-card)] px-4 py-3 text-[0.875rem] leading-snug text-pretty text-[var(--text-primary)] ${
                aviso.tipo === 'ok' ? 'bg-[var(--lav-soft)]' : 'border border-[var(--error)] bg-[var(--surface-2)]'
              }`}
            >
              {aviso.tipo === 'ok' ? (
                <span className="flex h-12 w-8 shrink-0 items-end justify-center" aria-hidden="true">
                  <Lavanda crece={!reduce} retraso={0.1} className="h-12 w-7" />
                </span>
              ) : (
                <AlertCircle className="size-5 shrink-0 text-[var(--error)]" aria-hidden="true" />
              )}
              <span className="min-w-0 flex-1">
                {aviso.texto}
                {aviso.tipo === 'error' && imagen && (
                  <a href={imagen.url} target="_blank" rel="noopener" className="-mb-2 inline-flex min-h-11 items-center font-semibold text-[var(--brand-plum)] underline underline-offset-4">
                    Abrir la imagen
                  </a>
                )}
              </span>
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 flex min-h-0 flex-1 items-center justify-center">
        <div
          className="fondo-marco relative h-full max-h-[30rem] max-w-full overflow-hidden"
          style={{ aspectRatio: `${ANCHO} / ${ALTO}` }}
          aria-busy={estado === 'creando'}
        >
          {estado === 'lista' && imagen && (
            <motion.img
              src={imagen.url}
              alt={`Fondo de pantalla con tu permiso: ${permiso.frase}`}
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4, ease: EASE }}
            />
          )}
          {estado === 'lista' && (
            <div className="pointer-events-none absolute inset-x-0 top-[9%] text-center text-[var(--text-primary)] opacity-55" aria-hidden="true">
              <p className="text-[0.625rem] font-semibold">{ahora.fecha}</p>
              <p className="text-[2.5rem] leading-none font-semibold tabular-nums">{ahora.hora}</p>
            </div>
          )}
          {estado === 'creando' && (
            <div className="fondo-cargando absolute inset-0 flex items-center justify-center">
              <p className="flex items-center gap-2 text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
                <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                Creando tu fondo…
              </p>
            </div>
          )}
          {estado === 'error' && (
            <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4 text-center">
              <p className="text-[0.8125rem] leading-snug text-[var(--text-secondary)]">No pudimos crear la imagen. Cierra otras apps y vuelve a intentarlo.</p>
              <button type="button" className="btn-suave w-auto! px-2" onClick={crear}>
                <RotateCcw className="size-4" aria-hidden="true" />
                Intentar de nuevo
              </button>
            </div>
          )}
        </div>
      </div>

      <p className="mt-2 text-center text-[0.8125rem] text-[var(--text-tertiary)]">La hora es solo de muestra: no va en la imagen.</p>

      <motion.div {...aparece(3)} className="mt-4">
        <button
          type="button"
          className="btn-3d"
          onClick={() => void guardar()}
          aria-disabled={estado !== 'lista' || guardando}
          aria-busy={guardando}
        >
          <span className="play" aria-hidden="true">
            {guardando ? (
              <Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />
            ) : (
              <Download className="size-3.5" />
            )}
          </span>
          {guardando ? 'Guardando…' : aviso?.tipo === 'ok' ? 'Guardarla otra vez' : tactil ? 'Guardar en mi celular' : 'Descargar la imagen'}
        </button>
      </motion.div>
    </div>
  );
}

function VistaMios({
  lista,
  guardados,
  borrados,
  acciones,
  irA,
}: {
  lista: PermisoDeHoy[];
  guardados: Set<string>;
  borrados: Set<string>;
  acciones: AccionesPermiso;
  irA: (v: Vista) => void;
}) {
  return (
    <div className="flex flex-col pt-2">
      <h1 className="font-[family-name:var(--font-display)] text-[1.625rem] leading-tight font-bold text-[var(--text-primary)]">
        Mis <span className="text-[var(--brand-plum)]">permisos</span>
      </h1>
      <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">Los que te abrazaron. Vuelve a ellos cuando los necesites.</p>

      {lista.length === 0 ? (
        <div className="tarjeta-3d mt-6 flex flex-col items-center px-6 py-8 text-center">
          <Lavanda className="h-16 w-10" />
          <p className="mt-4 text-[1rem] font-bold text-[var(--text-primary)]">Aquí vivirán tus favoritos</p>
          <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
            Toca el corazón en un permiso que te abrace, o escribe el tuyo.
          </p>
          <button type="button" className="btn-3d mt-6" onClick={() => irA('escribir')}>
            <PenLine className="size-4" aria-hidden="true" />
            Escribir mi permiso
          </button>
        </div>
      ) : (
        <ul className="mt-4 space-y-3">
          {lista.map((p) => {
            const borrado = borrados.has(p.id);
            const activo = p.propio ? !borrado : guardados.has(p.id);
            return (
              <li key={p.id} className={`tarjeta-3d flex items-start gap-3 px-4 py-3 transition-opacity duration-200 ${activo ? '' : 'opacity-60'}`}>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.8125rem] font-semibold text-[var(--text-tertiary)]">{p.tema}</p>
                  <p className="mt-1 font-[family-name:var(--font-display)] text-[1rem] leading-snug font-semibold text-[var(--text-primary)]">
                    {p.frase}
                  </p>
                </div>
                {p.propio ? (
                  <button
                    type="button"
                    onClick={() => (borrado ? acciones.onRecuperarPropio(p) : acciones.onBorrarPropio(p.id))}
                    aria-label={borrado ? 'Recuperar este permiso' : 'Borrar este permiso'}
                    className="-mr-2 flex size-12 shrink-0 items-center justify-center rounded-full text-[var(--text-tertiary)] transition-transform duration-100 active:scale-[0.94]"
                  >
                    {borrado ? <RotateCcw className="size-5" aria-hidden="true" /> : <Trash2 className="size-5" aria-hidden="true" />}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => acciones.onGuardar(p.id)}
                    aria-pressed={activo}
                    aria-label={activo ? 'Quitar de guardados' : 'Volver a guardar'}
                    className="-mr-2 flex size-12 shrink-0 items-center justify-center rounded-full transition-transform duration-100 active:scale-[0.94]"
                  >
                    <Heart className={`size-5 ${activo ? 'fill-[var(--brand-plum)] text-[var(--brand-plum)]' : 'text-[var(--text-tertiary)]'}`} aria-hidden="true" />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {lista.length > 0 && (
        <button type="button" className="btn-suave mt-4" onClick={() => irA('escribir')}>
          <PenLine className="size-4" aria-hidden="true" />
          Escribir otro permiso
        </button>
      )}
    </div>
  );
}

function VistaEscribir({ onGuardar }: { onGuardar: (t: string) => void }) {
  const [texto, setTexto] = useState('');
  const [aviso, setAviso] = useState<string | null>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const limpio = texto.trim().replace(/\s+/g, ' ');

  useEffect(() => {
    campo.current?.focus();
  }, []);

  const guardar = () => {
    if (limpio.length < LARGO_MIN) {
      setAviso(
        limpio.length === 0
          ? 'Escribe tu permiso, o toca uno de los inicios de arriba para empezar.'
          : 'Escribe un poco más: una frase completa que te quieras decir.',
      );
      campo.current?.focus();
      return;
    }
    onGuardar(limpio);
  };

  return (
    <div className="flex flex-col pt-2">
      <h1 className="font-[family-name:var(--font-display)] text-[1.625rem] leading-tight font-bold text-[var(--text-primary)]">
        Escribe <span className="text-[var(--brand-plum)]">tu permiso</span>
      </h1>
      <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
        En primera persona y en presente, como si ya fuera verdad. Será tu permiso de hoy.
      </p>

      <div className="mt-4 flex flex-wrap gap-2" aria-label="Para empezar">
        {INICIOS.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setTexto(i);
              setAviso(null);
              campo.current?.focus();
            }}
            className="min-h-11 rounded-full border border-[var(--border-sand)] bg-[var(--surface)] px-4 text-[0.875rem] font-semibold text-[var(--brand-plum)] shadow-[var(--elev-1)] transition-transform duration-100 active:scale-[0.97]"
          >
            {i.trim()}…
          </button>
        ))}
      </div>

      <label htmlFor="mi-permiso" className="mt-4 text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
        Mi permiso
      </label>
      <textarea
        id="mi-permiso"
        ref={campo}
        rows={5}
        maxLength={LARGO_MAX}
        value={texto}
        placeholder="Escribe aquí tu permiso…"
        aria-invalid={!!aviso}
        aria-describedby={aviso ? 'mi-permiso-aviso' : 'mi-permiso-cuenta'}
        onChange={(e) => {
          setTexto(e.target.value);
          if (aviso) setAviso(null);
        }}
        className="campo-3d mt-2 resize-none py-3 font-[family-name:var(--font-display)] text-[1.125rem]! leading-snug placeholder:font-[family-name:var(--font-body)] placeholder:text-[1rem] placeholder:font-normal placeholder:italic"
      />
      {aviso ? (
        <p id="mi-permiso-aviso" role="alert" className="mt-2 mb-6 text-[0.875rem] text-[var(--error)]">
          {aviso}
        </p>
      ) : (
        <p id="mi-permiso-cuenta" className="mt-2 mb-6 text-right text-[0.8125rem] text-[var(--text-tertiary)] tabular-nums">
          {texto.length}/{LARGO_MAX}
        </p>
      )}
      <button type="button" className="btn-3d" onClick={guardar}>
        <Heart className="size-4" aria-hidden="true" />
        Guardar mi permiso
      </button>
    </div>
  );
}

export function PermisoVista({
  abierta,
  onCerrar,
  permiso,
  nombre,
  dicho,
  guardados,
  todos,
  acciones,
}: {
  abierta: boolean;
  onCerrar: () => void;
  permiso: PermisoDeHoy;
  nombre: string;
  dicho: boolean;
  guardados: string[];
  /** Guardados + propios, para la lista. */
  todos: PermisoDeHoy[];
  acciones: AccionesPermiso;
}) {
  const reduce = useReducedMotion();
  const [vista, setVista] = useState<Vista>('hoy');
  // La lista se congela al entrar: quitar un favorito no lo hace desaparecer (se puede deshacer).
  const [foto, setFoto] = useState<PermisoDeHoy[]>([]);
  const [borrados, setBorrados] = useState<Set<string>>(new Set());

  const irA = (v: Vista) => {
    if (v === 'mios') {
      setFoto(todos);
      setBorrados(new Set());
    }
    setVista(v);
  };

  const cerrar = () => {
    onCerrar();
    window.setTimeout(() => setVista('hoy'), 300);
  };

  const set = new Set(guardados);
  const acc: AccionesPermiso = {
    ...acciones,
    onBorrarPropio: (id) => {
      setBorrados((b) => new Set(b).add(id));
      acciones.onBorrarPropio(id);
    },
    onRecuperarPropio: (p) => {
      setBorrados((b) => {
        const n = new Set(b);
        n.delete(p.id);
        return n;
      });
      acciones.onRecuperarPropio(p);
    },
  };

  return (
    <Capa
      abierta={abierta}
      onCerrar={cerrar}
      titulo="Tu permiso de hoy"
      tituloVisible={false}
      izquierda={
        vista !== 'hoy' ? (
          <button type="button" onClick={() => irA('hoy')} className="btn-suave w-auto! justify-start! px-2">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Tu permiso de hoy
          </button>
        ) : undefined
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={vista}
          initial={reduce ? false : { opacity: 0, x: vista === 'hoy' ? -12 : 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="flex flex-1 flex-col"
        >
          {vista === 'hoy' && (
            <VistaHoy
              permiso={permiso}
              nombre={nombre}
              dicho={dicho}
              guardado={set.has(permiso.id)}
              cuantos={todos.length}
              acciones={acc}
              irA={irA}
            />
          )}
          {vista === 'fondo' && <VistaFondo permiso={permiso} nombre={nombre} />}
          {vista === 'mios' && <VistaMios lista={foto} guardados={set} borrados={borrados} acciones={acc} irA={irA} />}
          {vista === 'escribir' && (
            <VistaEscribir
              onGuardar={(t) => {
                acciones.onEscribir(t);
                setVista('hoy');
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </Capa>
  );
}
