'use client';

// CLIENTAS — buscar a cualquier clienta, ver su estado y resolver su acceso:
// agregar a mano (correo + nombre), reenviar el correo de acceso, extender o quitar el acceso.
// Las acciones pasan por la función admin-acciones (verifica administradora en el servidor).

import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChevronDown, Loader2, Mail, Plus, Search, UserMinus, UserPlus, X } from 'lucide-react';
import { supabaseNavegador } from '@/lib/supabase/navegador';
import { ESTADOS, fechaCorta, fmtDinero, haceCuanto, nombreCanal, type Clienta } from './tipos';
import { EASE, Insignia, SinDatos } from './ui';

const FILTROS = [
  { clave: '', nombre: 'Todas' },
  { clave: 'activa', nombre: 'Pagando' },
  { clave: 'prueba', nombre: 'En prueba' },
  { clave: 'manual', nombre: 'A mano' },
  { clave: 'atrasada', nombre: 'Pago atrasado' },
  { clave: 'cancelada', nombre: 'Canceló' },
] as const;

const DURACIONES = [
  { dias: 7, nombre: '7 días' },
  { dias: 31, nombre: '1 mes' },
  { dias: 366, nombre: '1 año' },
  { dias: null, nombre: 'Sin fecha de fin' },
] as const;

type Mensaje = { tono: 'ok' | 'mal'; texto: string } | null;

async function pedirClientas(buscar: string, estado: string): Promise<{ filas: Clienta[] | null; error: boolean }> {
  try {
    const { data, error } = await supabaseNavegador().rpc('admin_clientas', { p_buscar: buscar || null, p_estado: estado || null });
    if (error) throw error;
    return { filas: (data ?? []) as Clienta[], error: false };
  } catch {
    return { filas: null, error: true };
  }
}

async function accion(cuerpo: Record<string, unknown>): Promise<{ ok: boolean; datos: Record<string, unknown> }> {
  try {
    const { data, error } = await supabaseNavegador().functions.invoke('admin-acciones', { body: cuerpo });
    if (error) {
      const ctx = (error as { context?: Response }).context;
      const datos = ctx && typeof ctx.json === 'function' ? await ctx.json().catch(() => ({})) : {};
      return { ok: false, datos };
    }
    return { ok: true, datos: (data ?? {}) as Record<string, unknown> };
  } catch {
    return { ok: false, datos: {} };
  }
}

function errorEnSimple(d: Record<string, unknown>): string {
  switch (d.error) {
    case 'correo':
      return 'Ese correo no parece válido. Revísalo (por ejemplo: nombre@gmail.com).';
    case 'sin_permiso':
      return 'Tu sesión venció o no es la de administradora. Vuelve a entrar.';
    case 'sin_acceso':
      return 'Esta clienta no tiene acceso vigente. Dale acceso primero y el correo sale solo.';
    case 'no_existe':
      return 'No encontré a esa clienta.';
    default:
      return 'No se pudo completar. Revisa tu conexión e inténtalo de nuevo.';
  }
}

export function Clientas() {
  const reduce = useReducedMotion();
  const [buscar, setBuscar] = useState('');
  const [consulta, setConsulta] = useState('');
  const [estado, setEstado] = useState('');
  const [vuelta, setVuelta] = useState(0);
  const [filas, setFilas] = useState<Clienta[] | null>(null);
  const [error, setError] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [abierta, setAbierta] = useState<string | null>(null);
  const [agregando, setAgregando] = useState(false);
  const [mensaje, setMensaje] = useState<Mensaje>(null);
  const [conteo, setConteo] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    let vivo = true;
    pedirClientas(consulta, estado).then((r) => {
      if (!vivo) return;
      setFilas(r.filas);
      if (r.filas && consulta === '' && estado === '') {
        const c: Record<string, number> = { '': r.filas.length };
        for (const f of r.filas) c[f.estado] = (c[f.estado] ?? 0) + 1;
        setConteo(c);
      }
      setError(r.error);
      setCargando(false);
    });
    return () => {
      vivo = false;
    };
  }, [consulta, estado, vuelta]);

  // Busca al dejar de escribir (no en cada tecla).
  useEffect(() => {
    const t = setTimeout(() => {
      if (buscar.trim() !== consulta) {
        setCargando(true);
        setConsulta(buscar.trim());
      }
    }, 350);
    return () => clearTimeout(t);
  }, [buscar, consulta]);

  const recargar = () => {
    setCargando(true);
    setVuelta((v) => v + 1);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Buscar por correo o nombre</span>
          <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-[var(--text-tertiary)]" aria-hidden />
          <input
            type="search"
            value={buscar}
            onChange={(e) => setBuscar(e.target.value)}
            placeholder="Buscar por correo o nombre"
            className="campo-3d min-h-12 w-full !pl-12"
            autoComplete="off"
          />
        </label>
        <button type="button" onClick={() => setAgregando((v) => !v)} aria-expanded={agregando} className="btn-3d sm:w-auto">
          {agregando ? <X className="size-5" aria-hidden /> : <UserPlus className="size-5" aria-hidden />}
          {agregando ? 'Cerrar' : 'Agregar clienta'}
        </button>
      </div>

      <AnimatePresence initial={false}>
        {agregando && (
          <motion.div initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }} transition={{ duration: reduce ? 0 : 0.25, ease: EASE }} className="overflow-hidden">
            <FormAcceso
              titulo="Agregar clienta a mano"
              ayuda="Le llega un correo con el enlace para entrar con su código. No cuenta como venta."
              onListo={(m) => {
                setMensaje(m);
                if (m?.tono === 'ok') {
                  setAgregando(false);
                  recargar();
                }
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {mensaje && (
        <p role="status" className={`tarjeta-3d flex items-start justify-between gap-3 p-4 text-[0.9375rem] ${mensaje.tono === 'ok' ? 'text-[var(--olive)]' : 'text-[var(--error)]'}`}>
          <span>{mensaje.texto}</span>
          <button type="button" onClick={() => setMensaje(null)} aria-label="Cerrar aviso" className="-m-2 flex size-11 shrink-0 items-center justify-center text-[var(--text-secondary)]">
            <X className="size-4" aria-hidden />
          </button>
        </p>
      )}

      <div role="group" aria-label="Filtrar por estado" className="-mx-4 flex gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
        {FILTROS.map((f) => (
          <button
            key={f.clave}
            type="button"
            aria-pressed={estado === f.clave}
            onClick={() => {
              if (estado === f.clave) return;
              setCargando(true);
              setEstado(f.clave);
            }}
            className={`min-h-11 shrink-0 rounded-full border px-4 text-[0.875rem] font-semibold transition-[color,background-color,transform] active:scale-[0.97] ${
              estado === f.clave ? 'border-[var(--brand-plum)] bg-[var(--brand-plum)] text-[var(--surface)]' : 'border-[var(--border-sand)] bg-[var(--surface)] text-[var(--text-secondary)]'
            }`}
          >
            {f.nombre}
            {conteo && <span className="ml-1.5 tabular-nums opacity-70">{conteo[f.clave] ?? 0}</span>}
          </button>
        ))}
      </div>

      {cargando && !filas ? (
        <div className="flex flex-col gap-3" aria-busy="true" aria-label="Cargando clientas">
          {[0, 1, 2].map((i) => (
            <div key={i} className="tarjeta-3d h-20 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div role="alert" className="tarjeta-3d p-4 text-[0.9375rem]">
          No pude traer la lista de clientas. Revisa tu conexión y{' '}
          <button type="button" onClick={recargar} className="font-semibold text-[var(--brand-plum)] underline underline-offset-4">
            vuelve a intentarlo
          </button>
          .
        </div>
      ) : filas && filas.length === 0 ? (
        <div className="tarjeta-3d flex flex-col items-start gap-3 p-5">
          <SinDatos por={consulta || estado ? 'Ninguna clienta coincide con esa búsqueda o filtro.' : 'Todavía no hay clientas. Cuando alguien compre o la agregues a mano, aparece aquí.'} />
          {!agregando && !consulta && !estado && (
            <button type="button" onClick={() => setAgregando(true)} className="btn-suave inline-flex min-h-11 items-center gap-2 px-4 font-semibold">
              <Plus className="size-4" aria-hidden /> Agregar la primera
            </button>
          )}
        </div>
      ) : (
        <ul className={`flex flex-col gap-3 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
          {filas?.map((c) => (
            <FilaClienta
              key={c.email}
              c={c}
              abierta={abierta === c.email}
              onAbrir={() => setAbierta(abierta === c.email ? null : c.email)}
              onCambio={(m) => {
                setMensaje(m);
                recargar();
              }}
            />
          ))}
        </ul>
      )}
      {filas && filas.length === 200 && <p className="text-[0.8125rem] text-[var(--text-secondary)]">Se muestran las 200 más recientes. Usa la búsqueda para encontrar a una en particular.</p>}
    </div>
  );
}

function FilaClienta({ c, abierta, onAbrir, onCambio }: { c: Clienta; abierta: boolean; onAbrir: () => void; onCambio: (m: Mensaje) => void }) {
  const est = ESTADOS[c.estado] ?? { nombre: c.estado, tono: 'neutro' as const };
  const reduce = useReducedMotion();
  const [modo, setModo] = useState<'nada' | 'extender' | 'quitar'>('nada');
  const [enviando, setEnviando] = useState(false);
  const viaHotmart = c.estado === 'activa' || c.estado === 'prueba';
  const fin = c.estado === 'prueba' ? c.prueba_hasta : c.acceso_hasta;

  async function reenviar() {
    setEnviando(true);
    const r = await accion({ accion: 'reenviar', email: c.email });
    setEnviando(false);
    onCambio(r.ok ? { tono: 'ok', texto: `Listo: le reenvié el correo de acceso a ${c.email}.` } : { tono: 'mal', texto: errorEnSimple(r.datos) });
  }
  async function quitar() {
    setEnviando(true);
    const r = await accion({ accion: 'quitar_acceso', email: c.email });
    setEnviando(false);
    setModo('nada');
    onCambio(r.ok ? { tono: 'ok', texto: `Listo: ${c.email} ya no puede entrar a la app.` } : { tono: 'mal', texto: errorEnSimple(r.datos) });
  }

  return (
    <li className="tarjeta-3d overflow-hidden">
      <button type="button" onClick={onAbrir} aria-expanded={abierta} className="flex w-full items-start justify-between gap-3 p-4 text-left transition-transform active:scale-[0.99]">
        <span className="min-w-0">
          <span className="block truncate font-semibold text-[var(--text-primary)]">{c.nombre || c.email.split('@')[0]}</span>
          <span className="block text-[0.8125rem] break-all text-[var(--text-secondary)]">{c.email}</span>
          <span className="mt-1 block text-[0.75rem] text-[var(--text-tertiary)]">
            Desde {fechaCorta(c.creado_en)}
            {c.ultima_visita ? ` · última visita ${fechaCorta(c.ultima_visita)}` : ' · aún no entra a la app'}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <span className="flex items-center gap-1">
            <Insignia tono={c.con_acceso ? est.tono : 'neutro'}>{est.nombre}</Insignia>
            <ChevronDown className={`size-4 text-[var(--text-tertiary)] transition-transform ${abierta ? 'rotate-180' : ''}`} aria-hidden />
          </span>
          {c.es_prueba && <span className="text-[0.6875rem] text-[var(--text-tertiary)]">cuenta de prueba</span>}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {abierta && (
          <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }} transition={{ duration: reduce ? 0 : 0.25, ease: EASE }} className="overflow-hidden">
            <div className="border-t border-[var(--border-sand)] px-4 pt-3 pb-4">
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-[0.8125rem]">
                <dt className="text-[var(--text-secondary)]">¿Puede entrar?</dt>
                <dd className="font-semibold">{c.con_acceso ? 'Sí' : 'No'}</dd>
                <dt className="text-[var(--text-secondary)]">{c.estado === 'prueba' ? 'Prueba termina' : 'Acceso hasta'}</dt>
                <dd className="font-semibold">{fin ? fechaCorta(fin) : c.estado === 'manual' ? 'Sin fecha de fin' : '—'}</dd>
                <dt className="text-[var(--text-secondary)]">Plan</dt>
                <dd className="font-semibold">{c.plan === 'anual' ? 'Anual' : c.plan === 'mensual' ? 'Mensual' : c.estado === 'manual' ? 'A mano' : '—'}</dd>
                <dt className="text-[var(--text-secondary)]">Llegó por</dt>
                <dd className="font-semibold">{c.origen ? nombreCanal(c.origen) : 'Sin etiqueta'}</dd>
                <dt className="text-[var(--text-secondary)]">Pagó en total</dt>
                <dd className="font-semibold">{c.pagado != null ? fmtDinero(c.pagado, c.moneda ?? 'USD') : '—'}</dd>
                <dt className="text-[var(--text-secondary)]">Pasos hechos</dt>
                <dd className="font-semibold">{c.pasos}</dd>
                <dt className="text-[var(--text-secondary)]">Cuenta creada</dt>
                <dd className="font-semibold">{c.tiene_cuenta ? 'Sí' : 'Todavía no'}</dd>
                <dt className="text-[var(--text-secondary)]">Último aviso de Hotmart</dt>
                <dd className="font-semibold">{c.ultimo_aviso_hotmart ? haceCuanto(c.ultimo_aviso_hotmart) : '—'}</dd>
              </dl>

              <div className="mt-4 flex flex-wrap gap-2">
                {c.con_acceso && (
                  <button type="button" disabled={enviando} onClick={reenviar} className="btn-suave inline-flex min-h-11 items-center gap-2 px-4 text-[0.875rem] font-semibold disabled:opacity-50">
                    {enviando ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Mail className="size-4" aria-hidden />} Reenviar correo de acceso
                  </button>
                )}
                {!viaHotmart && (
                  <button type="button" disabled={enviando} onClick={() => setModo(modo === 'extender' ? 'nada' : 'extender')} className="btn-suave inline-flex min-h-11 items-center gap-2 px-4 text-[0.875rem] font-semibold">
                    <UserPlus className="size-4" aria-hidden /> {c.con_acceso ? 'Cambiar duración' : 'Dar acceso'}
                  </button>
                )}
                {c.con_acceso && (
                  <button type="button" disabled={enviando} onClick={() => setModo(modo === 'quitar' ? 'nada' : 'quitar')} className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[0.875rem] font-semibold text-[var(--error)] transition-transform active:scale-[0.97]">
                    <UserMinus className="size-4" aria-hidden /> Quitar acceso
                  </button>
                )}
              </div>

              {modo === 'extender' && (
                <div className="mt-4">
                  <FormAcceso
                    titulo={c.con_acceso ? 'Cambiar duración del acceso' : 'Dar acceso'}
                    email={c.email}
                    nombre={c.nombre ?? ''}
                    onListo={(m) => {
                      setModo('nada');
                      onCambio(m);
                    }}
                  />
                </div>
              )}
              {modo === 'quitar' && (
                <div role="alertdialog" aria-label="Confirmar quitar acceso" className="mt-4 rounded-2xl border border-[var(--error)] bg-[var(--surface)] p-4">
                  <p className="text-[0.9375rem] font-semibold">¿Quitarle el acceso a {c.nombre || c.email}?</p>
                  <p className="mt-1 text-[0.8125rem] leading-relaxed text-[var(--text-secondary)]">
                    Deja de poder entrar desde ya. Su avance queda guardado y puedes devolverle el acceso cuando quieras.
                    {viaHotmart && ' Ojo: si paga por Hotmart, cancela también su suscripción allí, o Hotmart le seguirá cobrando y le devolverá el acceso en el próximo pago.'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button type="button" disabled={enviando} onClick={quitar} className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[var(--error)] px-4 text-[0.875rem] font-semibold text-[var(--surface)] disabled:opacity-50">
                      {enviando && <Loader2 className="size-4 animate-spin" aria-hidden />} Sí, quitar acceso
                    </button>
                    <button type="button" onClick={() => setModo('nada')} className="btn-suave inline-flex min-h-11 items-center px-4 text-[0.875rem] font-semibold">
                      No, dejarlo
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}

function FormAcceso({ titulo, ayuda, email: emailInicial = '', nombre: nombreInicial = '', onListo }: { titulo: string; ayuda?: string; email?: string; nombre?: string; onListo: (m: Mensaje) => void }) {
  const [email, setEmail] = useState(emailInicial);
  const [nombre, setNombre] = useState(nombreInicial);
  const [dias, setDias] = useState<number | null>(31);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fijo = emailInicial !== '';

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (enviando) return;
    const limpio = email.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(limpio)) {
      setError('Ese correo no parece válido. Revísalo (por ejemplo: nombre@gmail.com).');
      return;
    }
    setError(null);
    setEnviando(true);
    const r = await accion({ accion: 'dar_acceso', email: limpio, nombre: nombre.trim(), dias });
    setEnviando(false);
    if (!r.ok) {
      setError(errorEnSimple(r.datos));
      return;
    }
    if (r.datos.resultado === 'ya_tenia') {
      onListo({ tono: 'ok', texto: `${limpio} ya tiene acceso porque paga por Hotmart. Si no le llega el correo, ábrela en la lista y toca "Reenviar correo de acceso".` });
      return;
    }
    onListo({
      tono: r.datos.correo === false ? 'mal' : 'ok',
      texto:
        r.datos.correo === false
          ? `Le di acceso a ${limpio}, pero el correo no salió. Ábrela en la lista y toca "Reenviar correo de acceso".`
          : `Listo: ${limpio} ya tiene acceso y le llegó el correo para entrar.`,
    });
  }

  return (
    <form onSubmit={enviar} className="tarjeta-3d flex flex-col gap-4 p-5" noValidate>
      <div>
        <h3 className="text-[1.0625rem] font-semibold">{titulo}</h3>
        {ayuda && <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">{ayuda}</p>}
      </div>
      {!fijo && (
        <label className="flex flex-col gap-1.5">
          <span className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">Correo</span>
          <input type="email" inputMode="email" autoComplete="off" required value={email} onChange={(e) => setEmail(e.target.value)} className="campo-3d min-h-12" placeholder="nombre@gmail.com" />
        </label>
      )}
      <label className="flex flex-col gap-1.5">
        <span className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">Nombre (opcional)</span>
        <input type="text" autoComplete="off" maxLength={80} value={nombre} onChange={(e) => setNombre(e.target.value)} className="campo-3d min-h-12" placeholder="Cómo se llama" />
      </label>
      <fieldset>
        <legend className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">¿Por cuánto tiempo?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {DURACIONES.map((o) => (
            <label key={o.nombre} className={`flex min-h-11 cursor-pointer items-center justify-center rounded-full border px-3 text-[0.875rem] font-semibold ${dias === o.dias ? 'border-[var(--brand-plum)] bg-[var(--brand-plum)] text-[var(--surface)]' : 'border-[var(--border-sand)] bg-[var(--surface)] text-[var(--text-secondary)]'}`}>
              <input type="radio" name="duracion" className="sr-only" checked={dias === o.dias} onChange={() => setDias(o.dias)} />
              {o.nombre}
            </label>
          ))}
        </div>
      </fieldset>
      {error && (
        <p role="alert" className="text-[0.875rem] text-[var(--error)]">
          {error}
        </p>
      )}
      <button type="submit" disabled={enviando} className="btn-3d disabled:opacity-60">
        {enviando ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <UserPlus className="size-5" aria-hidden />}
        {enviando ? 'Dando acceso…' : 'Dar acceso y enviar correo'}
      </button>
    </form>
  );
}
