'use client';

// COSTOS — lo que solo la dueña sabe: impuestos, costos fijos del mes y gasto en anuncios por canal.
// Con esto el Resumen calcula la ganancia real. Vacío = "Sin datos" (nunca se asume 0).

import { useState, type FormEvent } from 'react';
import { Loader2, Save } from 'lucide-react';
import { supabaseNavegador } from '@/lib/supabase/navegador';
import { fmtDinero, nombreCanal, nombreMes, type ClaveAjuste, type DatosPanel } from './tipos';
import { Tarjeta } from './ui';

const CAMPOS: { clave: ClaveAjuste; nombre: string; ayuda: string; sufijo: string }[] = [
  { clave: 'impuestos_pct', nombre: 'Impuestos', ayuda: 'El % que pagas de lo que te deposita Hotmart. Pregúntale a tu contador si no lo sabes.', sufijo: '%' },
  { clave: 'costo_vercel', nombre: 'Dónde vive tu web (Vercel)', ayuda: 'Hoy en plan gratis: escribe 0 si no pagas.', sufijo: 'USD/mes' },
  { clave: 'costo_supabase', nombre: 'Dónde se guardan tus clientas (Supabase)', ayuda: 'Hoy en plan gratis: escribe 0 si no pagas.', sufijo: 'USD/mes' },
  { clave: 'costo_resend', nombre: 'Correos automáticos (Resend)', ayuda: 'Hoy en plan gratis: escribe 0 si no pagas.', sufijo: 'USD/mes' },
  { clave: 'costo_dominio', nombre: 'Dominio', ayuda: 'Lo que pagas al año dividido entre 12.', sufijo: 'USD/mes' },
  { clave: 'costo_otros', nombre: 'Otros', ayuda: 'Herramientas, diseño, lo que pagues cada mes por el negocio.', sufijo: 'USD/mes' },
];

const CANALES_COMUNES = ['ig_bio', 'ig_historia', 'fb_pagina', 'fb_grupo', 'wa'];

export function Costos({ d, onGuardado }: { d: DatosPanel; onGuardado: () => void }) {
  return (
    <div className="flex flex-col gap-6">
      <AjustesFijos d={d} onGuardado={onGuardado} />
      <GastoCanales d={d} onGuardado={onGuardado} />
    </div>
  );
}

function AjustesFijos({ d, onGuardado }: { d: DatosPanel; onGuardado: () => void }) {
  const [valores, setValores] = useState<Record<string, string>>(() =>
    Object.fromEntries(CAMPOS.map((c) => [c.clave, d.ajustes[c.clave] == null ? '' : String(d.ajustes[c.clave]).replace('.', ',')])),
  );
  const [estado, setEstado] = useState<'quieto' | 'guardando' | 'ok' | 'error'>('quieto');
  const [error, setError] = useState('');
  const [campoMal, setCampoMal] = useState<ClaveAjuste | null>(null);

  async function guardar(e: FormEvent) {
    e.preventDefault();
    const cuerpo: Record<string, number | null> = {};
    for (const c of CAMPOS) {
      const t = valores[c.clave].trim().replace(',', '.');
      if (t === '') {
        cuerpo[c.clave] = null;
        continue;
      }
      const n = Number(t);
      if (!Number.isFinite(n) || n < 0 || (c.clave === 'impuestos_pct' && n > 60)) {
        setError(`Escribe un número ${c.clave === 'impuestos_pct' ? 'entre 0 y 60' : 'de 0 o más'}, o déjalo vacío.`);
        setCampoMal(c.clave);
        setEstado('error');
        return;
      }
      cuerpo[c.clave] = n;
    }
    setCampoMal(null);
    setEstado('guardando');
    const { error: err } = await supabaseNavegador().rpc('admin_guardar_ajustes', { p: cuerpo });
    if (err) {
      setError('No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.');
      setEstado('error');
      return;
    }
    setEstado('ok');
    onGuardado();
  }

  return (
    <Tarjeta titulo="Tus costos fijos" ayuda="Se restan cada mes para calcular cuánto te queda limpio. Deja vacío lo que no sepas: el panel dirá «Sin datos».">
      <form onSubmit={guardar} className="mt-4 flex flex-col gap-4" noValidate>
        <div className="grid gap-4 md:grid-cols-2">
          {CAMPOS.map((c) => (
            <label key={c.clave} className="flex flex-col gap-1.5">
              <span className="text-[0.875rem] font-semibold text-[var(--text-primary)]">{c.nombre}</span>
              <span className="relative">
                <input
                  type="text"
                  inputMode="decimal"
                  value={valores[c.clave]}
                  onChange={(e) => {
                    setValores((v) => ({ ...v, [c.clave]: e.target.value }));
                    setEstado('quieto');
                    if (campoMal === c.clave) setCampoMal(null);
                  }}
                  placeholder={c.clave === 'impuestos_pct' ? 'Ej.: 10' : 'Ej.: 5'}
                  aria-invalid={campoMal === c.clave}
                  aria-describedby={campoMal === c.clave ? `error-${c.clave}` : undefined}
                  className="campo-3d min-h-12 w-full !pr-24"
                />
                <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-[0.8125rem] text-[var(--text-tertiary)]">{c.sufijo}</span>
              </span>
              {estado === 'error' && campoMal === c.clave && (
                <span id={`error-${c.clave}`} role="alert" className="text-[0.8125rem] font-semibold text-[var(--error)]">
                  {error}
                </span>
              )}
              <span className="text-[0.75rem] leading-snug text-[var(--text-secondary)]">{c.ayuda}</span>
            </label>
          ))}
        </div>
        {estado === 'error' && !campoMal && <p role="alert" className="text-[0.875rem] text-[var(--error)]">{error}</p>}
        {estado === 'ok' && <p role="status" className="text-[0.875rem] font-semibold text-[var(--olive)]">Guardado. El resumen ya usa estos números.</p>}
        <button type="submit" disabled={estado === 'guardando'} className="btn-3d md:w-auto md:self-start disabled:opacity-60">
          {estado === 'guardando' ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Save className="size-5" aria-hidden />}
          Guardar costos
        </button>
      </form>
    </Tarjeta>
  );
}

function GastoCanales({ d, onGuardado }: { d: DatosPanel; onGuardado: () => void }) {
  const canales = Array.from(new Set([...d.canales.map((c) => c.canal).filter((c) => c !== 'directo' && c !== 'manual'), ...CANALES_COMUNES]));
  const [canal, setCanal] = useState(canales[0] ?? 'ig_bio');
  const [monto, setMonto] = useState('');
  const [estado, setEstado] = useState<'quieto' | 'guardando' | 'ok' | 'error'>('quieto');
  const [mensaje, setMensaje] = useState('');
  const [confirmarBorrar, setConfirmarBorrar] = useState(false);
  const [deshacer, setDeshacer] = useState<{ canal: string; monto: number } | null>(null);
  const [borrados, setBorrados] = useState<string[]>([]);
  const conGasto = d.canales.filter((c) => c.gasto != null && !borrados.includes(c.canal));

  async function guardar(e: FormEvent) {
    e.preventDefault();
    const t = monto.trim().replace(',', '.');
    const n = Number(t);
    if (t === '' || !Number.isFinite(n) || n < 0) {
      setMensaje('Escribe cuánto gastaste: un número de 0 o más (por ejemplo 20 o 12,50).');
      setEstado('error');
      return;
    }
    if (n === 0 && !confirmarBorrar) {
      setConfirmarBorrar(true);
      setEstado('quieto');
      return;
    }
    setConfirmarBorrar(false);
    const previo = d.canales.find((x) => x.canal === canal)?.gasto ?? null;
    setEstado('guardando');
    const { error } = await supabaseNavegador().rpc('admin_guardar_gasto', { p_mes: d.mes, p_canal: canal, p_monto: n });
    if (error) {
      setMensaje('No se pudo guardar: parece que no hay conexión. Inténtalo de nuevo en un momento.');
      setEstado('error');
      return;
    }
    setMensaje(n === 0 ? `Borrado el gasto de ${nombreCanal(canal)}.` : `Anotado: ${fmtDinero(n)} en ${nombreCanal(canal)}.`);
    setDeshacer(n === 0 && previo ? { canal, monto: previo } : null);
    setBorrados((b) => (n === 0 ? [...b, canal] : b.filter((x) => x !== canal)));
    setEstado('ok');
    setMonto('');
    onGuardado();
  }

  async function revertir() {
    if (!deshacer) return;
    setEstado('guardando');
    const { error } = await supabaseNavegador().rpc('admin_guardar_gasto', { p_mes: d.mes, p_canal: deshacer.canal, p_monto: deshacer.monto });
    if (error) {
      setMensaje('No se pudo deshacer: parece que no hay conexión. Inténtalo de nuevo.');
      setEstado('error');
      return;
    }
    setMensaje(`Listo: volvió el gasto de ${fmtDinero(deshacer.monto)} en ${nombreCanal(deshacer.canal)}.`);
    setBorrados((b) => b.filter((x) => x !== deshacer.canal));
    setDeshacer(null);
    setEstado('ok');
    onGuardado();
  }

  return (
    <Tarjeta titulo={`Gasto en anuncios · ${nombreMes(d.mes)}`} ayuda="Si pagas anuncios o colaboraciones, anota cuánto gastaste por canal. Así ves cuánto te cuesta cada clienta.">
      {conGasto.length > 0 ? (
        <ul className="mt-4 flex flex-col gap-2 text-[0.875rem]">
          {conGasto.map((c) => (
            <li key={c.canal} className="flex justify-between gap-3 border-t border-[var(--border-sand)] pt-2 first:border-0 first:pt-0">
              <span>{nombreCanal(c.canal)}</span>
              <span className="font-semibold tabular-nums">{fmtDinero(c.gasto ?? 0)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-[0.875rem] text-[var(--text-secondary)]">Sin gastos anotados este mes: tu tráfico es orgánico (gratis).</p>
      )}
      <form onSubmit={guardar} className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto] md:items-end" noValidate>
        <label className="flex flex-col gap-1.5">
          <span className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">Canal</span>
          <select value={canal} onChange={(e) => { setCanal(e.target.value); setConfirmarBorrar(false); }} className="campo-3d min-h-12">
            {canales.map((c) => (
              <option key={c} value={c}>
                {nombreCanal(c)}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">Monto del mes (USD)</span>
          <input type="text" inputMode="decimal" value={monto} onChange={(e) => { setMonto(e.target.value); setConfirmarBorrar(false); setEstado('quieto'); }} className="campo-3d min-h-12" placeholder="Ej.: 20" />
        </label>
        <button type="submit" disabled={estado === 'guardando'} className={`btn-suave min-h-12 px-5 font-semibold transition-transform active:scale-[0.97] disabled:opacity-60 ${confirmarBorrar ? 'text-[var(--error)]' : ''}`}>
          {estado === 'guardando' ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Save className="size-5" aria-hidden />}
          {confirmarBorrar ? 'Sí, borrar' : 'Anotar gasto'}
        </button>
      </form>
      {confirmarBorrar && <p role="alert" className="mt-2 text-[0.875rem] text-[var(--text-primary)]">Con 0 se borra el gasto de {nombreCanal(canal)} de este mes. ¿Seguro? Toca «Sí, borrar» o cambia el monto.</p>}
      {estado === 'error' && <p role="alert" className="mt-2 text-[0.875rem] text-[var(--error)]">{mensaje}</p>}
      {estado === 'ok' && (
        <p role="status" className="mt-2 flex flex-wrap items-center gap-x-3 text-[0.875rem] font-semibold text-[var(--olive)]">
          {mensaje}
          {deshacer && (
            <button type="button" onClick={revertir} className="min-h-11 font-semibold text-[var(--brand-plum)] underline decoration-[var(--accent)] underline-offset-4">
              Deshacer
            </button>
          )}
        </p>
      )}
    </Tarjeta>
  );
}
