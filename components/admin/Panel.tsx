'use client';

// PANEL DE LA DUEÑA — decide, no decora (21 + 40 + 60). Siete secciones sobre un mes real con
// navegación ← →. Todo sale de panel_mes() / admin_clientas(), que revisan en la base que quien
// pregunta sea administradora. Si un dato no existe: "Sin datos". Nunca se inventa un número.

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, ChevronLeft, Loader2, ChevronRight, RefreshCw } from 'lucide-react';
import { supabaseNavegador } from '@/lib/supabase/navegador';
import { nombreMes, haceCuanto, type DatosPanel, type ErroresWeb, type Seccion } from './tipos';
import { Canales, Resumen, Salud, Uso, Ventas } from './Secciones';
import { Clientas } from './Clientas';
import { Costos } from './Costos';
import { EASE } from './ui';

const SECCIONES = [
  { clave: 'resumen', nombre: 'Resumen' },
  { clave: 'ventas', nombre: 'Ventas' },
  { clave: 'clientas', nombre: 'Clientas' },
  { clave: 'uso', nombre: 'Uso' },
  { clave: 'canales', nombre: 'Canales' },
  { clave: 'salud', nombre: 'Salud' },
  { clave: 'costos', nombre: 'Costos' },
] as const satisfies readonly { clave: Seccion; nombre: string }[];
const esSeccion = (x: string | null): x is Seccion => SECCIONES.some((s) => s.clave === x);

function mesActual(): string {
  const h = new Date();
  return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-01`;
}
function moverMes(mes: string, n: number): string {
  const [a, m] = mes.split('-').map(Number);
  const f = new Date(a, m - 1 + n, 1);
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-01`;
}

async function pedirPanel(mes: string): Promise<{ datos: DatosPanel | null; error: string | null }> {
  try {
    const zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const [a, m] = mes.split('-').map(Number);
    const desde = new Date(a, m - 1, 1).toISOString();
    const hasta = new Date(a, m, 1).toISOString();
    const sb = supabaseNavegador();
    const [panel, errores] = await Promise.all([
      sb.rpc('panel_mes', { p_mes: mes, p_tz: zona }),
      sb.rpc('admin_errores_web', { p_desde: desde, p_hasta: hasta }),
    ]);
    if (panel.error || !panel.data) throw panel.error ?? new Error('vacío');
    // Si el registro de errores no responde, el resto del panel se muestra igual ("Sin datos" en Salud).
    const datos = { ...(panel.data as DatosPanel), errores_web: errores.error ? null : (errores.data as ErroresWeb) };
    return { datos, error: null };
  } catch {
    return {
      datos: null,
      error: 'No pude traer tus números. Revisa tu conexión y toca "Actualizar". Si sigue igual, tu sesión puede haber vencido: vuelve a entrar.',
    };
  }
}

export function PanelCargando() {
  return (
    <main className="app-fondo min-h-dvh px-4 py-8" aria-busy="true" aria-label="Cargando tu panel">
      <div className="mx-auto max-w-5xl">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-[var(--surface-2)]" />
        <div className="mt-6 flex gap-2 overflow-hidden">
          {SECCIONES.map((s) => (
            <div key={s.clave} className="h-11 w-24 shrink-0 animate-pulse rounded-full bg-[var(--surface-2)]" />
          ))}
        </div>
        <div className="tarjeta-3d mt-6 h-40 animate-pulse" />
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="tarjeta-3d h-28 animate-pulse" />
          ))}
        </div>
      </div>
    </main>
  );
}

export function Panel() {
  const [mes, setMes] = useState(mesActual);
  const params = useSearchParams();
  const [seccion, setSeccion] = useState<Seccion>(() => {
    const q = params.get('seccion');
    return esSeccion(q) ? q : 'resumen';
  });
  const [datos, setDatos] = useState<DatosPanel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const [vuelta, setVuelta] = useState(0);
  const reduce = useReducedMotion();
  const barra = useRef<HTMLUListElement>(null);
  const hayDatos = datos !== null;
  useEffect(() => {
    barra.current?.querySelector('[aria-current="page"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [seccion, hayDatos]);

  const sinAntes = datos ? !datos.hay_meses_antes : true;
  const enCurso = mes === mesActual();
  useEffect(() => {
    // Flechas ← → del teclado cambian de mes (si no está escribiendo en un campo).
    const tecla = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      if (cargando) return;
      if (e.key === 'ArrowLeft' && !sinAntes) {
        setCargando(true);
        setMes((m) => moverMes(m, -1));
      } else if (e.key === 'ArrowRight' && !enCurso) {
        setCargando(true);
        setMes((m) => moverMes(m, 1));
      }
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [cargando, sinAntes, enCurso]);

  useEffect(() => {
    let vivo = true;
    pedirPanel(mes).then((r) => {
      if (!vivo) return;
      if (r.datos) setDatos(r.datos);
      setError(r.error);
      setCargando(false);
    });
    return () => {
      vivo = false;
    };
  }, [mes, vuelta]);

  const recargar = () => {
    setCargando(true);
    setVuelta((v) => v + 1);
  };
  const irA = (n: number) => {
    setCargando(true);
    setMes((m) => moverMes(m, n));
  };

  const ir = (s: Seccion) => {
    setSeccion(s);
    const url = new URL(window.location.href);
    if (s === 'resumen') url.searchParams.delete('seccion');
    else url.searchParams.set('seccion', s);
    window.history.replaceState(null, '', url);
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  if (!datos && cargando) return <PanelCargando />;

  const esteMes = mes === mesActual();

  return (
    <main className="app-fondo min-h-dvh px-4 pt-8 pb-16">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.875rem] font-semibold text-[var(--text-secondary)]">
              De Luchar a <span className="font-[family-name:var(--font-script)] text-[1.625rem] font-normal text-[var(--brand-plum)]">Merecer</span>
            </p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-[2rem] leading-tight font-bold text-[var(--text-primary)]">Tu panel</h1>
            {datos && <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">Actualizado {haceCuanto(datos.generado)} · en tu hora local</p>}
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-full border border-[var(--border-sand)] bg-[var(--surface)]">
              <button type="button" onClick={() => irA(-1)} disabled={cargando || (datos ? !datos.hay_meses_antes : false)} aria-label="Mes anterior" className="flex size-11 items-center justify-center text-[var(--brand-plum)] transition-transform active:scale-[0.9] disabled:opacity-30">
                <ChevronLeft className="size-5" aria-hidden />
              </button>
              <span className="min-w-36 text-center text-[0.9375rem] font-semibold text-[var(--text-primary)]" aria-live="polite">
                {nombreMes(mes)}
              </span>
              <button type="button" onClick={() => irA(1)} disabled={cargando || esteMes} aria-label="Mes siguiente" className="flex size-11 items-center justify-center text-[var(--brand-plum)] transition-transform active:scale-[0.9] disabled:opacity-30">
                <ChevronRight className="size-5" aria-hidden />
              </button>
            </div>
            <button type="button" onClick={recargar} disabled={cargando} aria-label="Actualizar" className="flex size-11 items-center justify-center rounded-full border border-[var(--border-sand)] bg-[var(--surface)] text-[var(--brand-plum)] transition-transform active:scale-[0.9] disabled:opacity-50">
              <RefreshCw className={`size-5 ${cargando ? 'animate-spin' : ''}`} aria-hidden />
            </button>
          </div>
        </header>

        <nav aria-label="Secciones del panel" className="sticky top-0 z-10 -mx-4 mt-6 bg-[color-mix(in_oklab,var(--bg)_92%,transparent)] py-3 backdrop-blur-sm">
          <ul ref={barra} className="flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 [scrollbar-width:none] md:flex-wrap md:overflow-visible">
            {SECCIONES.map((s) => (
              <li key={s.clave} className="shrink-0 snap-start">
                <button
                  type="button"
                  onClick={() => ir(s.clave)}
                  aria-current={seccion === s.clave ? 'page' : undefined}
                  className={`min-h-11 rounded-full border px-4 text-[0.875rem] font-semibold transition-[color,background-color,transform] active:scale-[0.97] ${
                    seccion === s.clave ? 'border-[var(--brand-plum)] bg-[var(--brand-plum)] text-[var(--surface)]' : 'border-[var(--border-sand)] bg-[var(--surface)] text-[var(--text-secondary)]'
                  }`}
                >
                  {s.nombre}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        {error && (
          <div role="alert" className="tarjeta-3d mt-4 flex gap-3 p-4 text-[0.9375rem]">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[var(--error)]" aria-hidden />
            <p>{error}</p>
          </div>
        )}

        {datos && cargando && (
          <p role="status" className="mt-4 flex items-center gap-2 text-[0.875rem] font-semibold text-[var(--text-secondary)]">
            <Loader2 className="size-4 animate-spin" aria-hidden /> Trayendo los números de {nombreMes(mes)}…
          </p>
        )}

        {datos && (
          <motion.div
            key={`${seccion}-${datos.mes}`}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: EASE }}
            className={`mt-4 transition-opacity ${cargando ? 'opacity-60' : ''}`}
          >
            {seccion === 'resumen' && <Resumen d={datos} onIr={ir} />}
            {seccion === 'ventas' && <Ventas d={datos} />}
            {seccion === 'clientas' && <Clientas />}
            {seccion === 'uso' && <Uso d={datos} />}
            {seccion === 'canales' && <Canales d={datos} />}
            {seccion === 'salud' && <Salud d={datos} />}
            {seccion === 'costos' && <Costos key={datos.mes} d={datos} onGuardado={recargar} />}
          </motion.div>
        )}
      </div>
    </main>
  );
}
