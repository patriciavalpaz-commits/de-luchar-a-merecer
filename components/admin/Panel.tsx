'use client';

// PANEL DE LA DUEÑA — decide, no decora (21 + 60). Solo agregados: la base (panel_admin) revisa que
// quien pregunta sea administradora y nunca devuelve correos. Distingue "0" de "sin datos" y de "error".

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, CheckCircle2, Info, RefreshCw } from 'lucide-react';
import { supabaseNavegador } from '@/lib/supabase/navegador';
import { Contador } from '@/components/app/refugio/Contador';

type Paso = { clave: string; embudo: 'cuaderno' | 'app'; actual: number; anterior: number };
type Venta = { producto: string; moneda: string; ventas: number; bruto: number; reembolsos: number; reembolsado: number };
type Canal = { canal: string; visitas: number; checkouts: number; ventas: number };
type Datos = {
  generado: string;
  dias: number;
  zona: string;
  embudo: Paso[];
  pruebas: { iniciadas: number; iniciadas_antes: number; en_curso: number; canceladas_antes_de_cobro: number; pasaron_a_pago: number };
  suscripciones: { activas_mensual: number; activas_anual: number; en_prueba: number; pago_atrasado: number; canceladas_con_acceso: number };
  ventas: Venta[];
  ventas_antes: number;
  canales: Canal[];
  uso: { dias_con_visita_al_refugio: number; pasos_completados: number };
  serie: { dia: string; visitas: number; checkouts: number; ventas: number }[];
  salud: {
    ultimo_evento: string | null;
    eventos_qa_excluidos: number;
    sesiones: number;
    sesiones_sin_canal: number;
    ultimo_aviso_hotmart: string | null;
    avisos_hotmart_rechazados: number;
    avisos_hotmart_con_error: number;
    cuaderno_conectado: boolean;
    correos_enviados: number;
  };
};

const PERIODOS = [7, 30] as const;
const EASE = [0.16, 1, 0.3, 1] as const;

const NOMBRE_PASO: Record<string, string> = {
  landing: 'Visitaron la página del cuaderno',
  checkout_cuaderno: 'Tocaron "comprar" el cuaderno',
  bienvenida: 'Abrieron la prueba gratis de la app',
  onboarding: 'Empezaron las preguntas',
  onboarding_fin: 'Terminaron las preguntas',
  paywall: 'Vieron los planes y precios',
  checkout_app: 'Tocaron "empezar prueba"',
};

const NOMBRE_PRODUCTO: Record<string, string> = { mi_refugio: 'Mi Refugio (app)', cuaderno: 'Cuaderno', kit: 'Kit de Rescate' };

function nombreCanal(c: string): string {
  const fijo: Record<string, string> = {
    directo: 'Directo (sin etiqueta)',
    'sin etiqueta': 'Sin etiqueta',
    ig_bio: 'Bio de Instagram',
    ig_historia: 'Historias de Instagram',
    ig: 'Instagram',
    fb_pagina: 'Página de Facebook',
    fb_grupo: 'Grupos de Facebook',
    wa: 'WhatsApp',
  };
  if (fijo[c]) return fijo[c];
  const qr = /^cuaderno-(\d)$/.exec(c);
  if (qr) return `QR del cuaderno (parte ${qr[1]})`;
  return c;
}

const fmtNum = (n: number) => n.toLocaleString('es');
const fmtDinero = (n: number, moneda: string) => {
  try {
    return n.toLocaleString('es', { style: 'currency', currency: moneda, maximumFractionDigits: 2 });
  } catch {
    return `${n.toLocaleString('es')} ${moneda}`;
  }
};
function haceCuanto(iso: string | null): string {
  if (!iso) return 'nunca';
  const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (min < 2) return 'hace un momento';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 48) return `hace ${h} h`;
  return `hace ${Math.round(h / 24)} días`;
}
const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);

async function pedirPanel(d: number): Promise<{ datos: Datos | null; error: string | null }> {
  try {
    const zona = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const { data, error } = await supabaseNavegador().rpc('panel_admin', { p_dias: d, p_tz: zona });
    if (error || !data) throw error ?? new Error('sin datos');
    return { datos: data as Datos, error: null };
  } catch {
    return {
      datos: null,
      error: 'No pude traer tus números. Revisa tu conexión y toca "Actualizar". Si sigue igual, puede que tu sesión haya vencido: vuelve a entrar.',
    };
  }
}

export function PanelCargando() {
  return (
    <main className="app-fondo min-h-dvh px-4 py-8" aria-busy="true" aria-label="Cargando tu panel">
      <div className="mx-auto max-w-3xl">
        <div className="h-8 w-48 animate-pulse rounded-xl bg-[var(--surface-2)]" />
        <div className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="tarjeta-3d h-28 animate-pulse" />
          ))}
        </div>
        <div className="tarjeta-3d mt-6 h-48 animate-pulse" />
      </div>
    </main>
  );
}

export function Panel() {
  const [dias, setDias] = useState<(typeof PERIODOS)[number]>(7);
  const [datos, setDatos] = useState<Datos | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cargando, setCargando] = useState(true);
  const reduce = useReducedMotion();

  const [vuelta, setVuelta] = useState(0);

  // Pide los números; el estado solo cambia cuando llega la respuesta (no dentro del efecto).
  useEffect(() => {
    let vivo = true;
    pedirPanel(dias).then((r) => {
      if (!vivo) return;
      if (r.datos) setDatos(r.datos);
      setError(r.error);
      setCargando(false);
    });
    return () => {
      vivo = false;
    };
  }, [dias, vuelta]);

  const recargar = (d: (typeof PERIODOS)[number]) => {
    setCargando(true);
    if (d === dias) setVuelta((v) => v + 1);
    else setDias(d);
  };

  if (!datos && cargando) return <PanelCargando />;

  const entra = (i: number) =>
    reduce ? {} : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.35, ease: EASE, delay: i * 0.06 } };

  return (
    <main className="app-fondo min-h-dvh px-4 pt-8 pb-16">
      <div className="mx-auto max-w-3xl">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[0.75rem] font-semibold tracking-[0.12em] text-[var(--accent)] uppercase">De Luchar a Merecer</p>
            <h1 className="mt-1 font-[family-name:var(--font-display)] text-[2rem] leading-tight font-bold text-[var(--text-primary)]">
              Tu panel
            </h1>
            {datos && (
              <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">
                Actualizado {haceCuanto(datos.generado)} · tu hora local
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <div role="tablist" aria-label="Periodo" className="flex rounded-full border border-[var(--border-sand)] bg-[var(--surface)] p-1">
              {PERIODOS.map((p) => (
                <button
                  key={p}
                  role="tab"
                  aria-selected={dias === p}
                  onClick={() => recargar(p)}
                  className={`min-h-10 rounded-full px-4 text-[0.875rem] font-semibold transition-colors ${
                    dias === p ? 'bg-[var(--brand-plum)] text-[var(--surface)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {p} días
                </button>
              ))}
            </div>
            <button
              onClick={() => recargar(dias)}
              disabled={cargando}
              aria-label="Actualizar"
              className="flex size-11 items-center justify-center rounded-full border border-[var(--border-sand)] bg-[var(--surface)] text-[var(--brand-plum)] disabled:opacity-50"
            >
              <RefreshCw className={`size-5 ${cargando ? 'animate-spin' : ''}`} aria-hidden />
            </button>
          </div>
        </header>

        {error && (
          <div role="alert" className="tarjeta-3d mt-6 flex gap-3 p-4 text-[0.9375rem] text-[var(--text-primary)]">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-[var(--error)]" aria-hidden />
            <p>{error}</p>
          </div>
        )}

        {datos && <Contenido datos={datos} entra={entra} />}
      </div>
    </main>
  );
}

type Entra = (i: number) => object;

function Contenido({ datos, entra }: { datos: Datos; entra: Entra }) {
  const paso = (c: string) => datos.embudo.find((p) => p.clave === c) ?? { clave: c, embudo: 'app', actual: 0, anterior: 0 };
  const visitas = paso('landing').actual + paso('bienvenida').actual;
  const visitasAntes = paso('landing').anterior + paso('bienvenida').anterior;
  const checkouts = paso('checkout_cuaderno').actual + paso('checkout_app').actual;
  const checkoutsAntes = paso('checkout_cuaderno').anterior + paso('checkout_app').anterior;
  const ventas = datos.ventas.reduce((s, v) => s + v.ventas, 0);
  const s = datos.salud;
  const sinCanal = pct(s.sesiones_sin_canal, s.sesiones);

  const avisos: { tono: 'aviso' | 'info'; titulo: string; texto: string }[] = [];
  if (!s.cuaderno_conectado)
    avisos.push({
      tono: 'aviso',
      titulo: 'Las ventas del cuaderno todavía no llegan aquí',
      texto: 'Hotmart solo avisa las ventas de la app. Para verlas aquí hay que conectar también el cuaderno y el kit en Hotmart (te guío).',
    });
  if (checkouts > 0 && ventas === 0 && datos.pruebas.iniciadas === 0)
    avisos.push({
      tono: 'info',
      titulo: `${fmtNum(checkouts)} ${checkouts === 1 ? 'persona tocó' : 'personas tocaron'} comprar y no llegó ninguna compra`,
      texto: 'Es normal al principio, pero si se repite, revisa el pago de Hotmart desde tu celular para ver si algo traba.',
    });
  if (sinCanal !== null && sinCanal > 50)
    avisos.push({
      tono: 'info',
      titulo: `${sinCanal}% de las visitas llega sin etiqueta`,
      texto: 'Usa siempre los enlaces del plan de contenido (bio, historias, grupos) para saber qué canal te trae clientas.',
    });
  if (visitas < 100)
    avisos.push({
      tono: 'info',
      titulo: 'Todavía son pocas visitas para sacar conclusiones',
      texto: 'Con menos de 100 visitas, una diferencia puede ser casualidad. Sigue publicando y mira la tendencia, no un día suelto.',
    });

  const maxSerie = Math.max(1, ...datos.serie.map((d) => d.visitas));

  return (
    <>
      {avisos.length > 0 && (
        <motion.section {...entra(0)} aria-label="Avisos" className="mt-6 flex flex-col gap-3">
          {avisos.map((a) => (
            <div key={a.titulo} className="tarjeta-3d flex gap-3 p-4">
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-full ${a.tono === 'aviso' ? 'bg-[color-mix(in_oklab,var(--accent)_14%,transparent)] text-[var(--accent)]' : 'bg-[var(--lav-soft)] text-[var(--brand-plum)]'}`}>
                {a.tono === 'aviso' ? <AlertTriangle className="size-5" aria-hidden /> : <Info className="size-5" aria-hidden />}
              </span>
              <div className="min-w-0">
                <p className="text-[0.9375rem] font-semibold text-[var(--text-primary)]">{a.titulo}</p>
                <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">{a.texto}</p>
              </div>
            </div>
          ))}
        </motion.section>
      )}

      <motion.section {...entra(1)} aria-label="Resumen" className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi titulo="Visitas" valor={visitas} antes={visitasAntes} ayuda="Personas distintas que abrieron tu página o la prueba gratis" />
        <Kpi titulo="Tocaron comprar" valor={checkouts} antes={checkoutsAntes} ayuda="Personas que pasaron al pago de Hotmart" />
        <Kpi titulo="Pruebas gratis" valor={datos.pruebas.iniciadas} antes={datos.pruebas.iniciadas_antes} ayuda="Confirmadas por Hotmart" />
        <Kpi titulo="Ventas" valor={ventas} antes={datos.ventas_antes} ayuda="Cobros confirmados por Hotmart" destacado />
      </motion.section>

      <motion.section {...entra(2)} className="tarjeta-3d mt-6 p-5" aria-labelledby="t-serie">
        <h2 id="t-serie" className="text-[1.0625rem] font-semibold text-[var(--text-primary)]">
          Visitas por día
        </h2>
        <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">Últimos {datos.dias} días. El punto dorado marca los días con alguien que tocó comprar.</p>
        <div className="mt-5 flex h-36 items-end gap-1" role="img" aria-label={`Visitas por día: ${datos.serie.map((d) => `${d.dia} ${d.visitas}`).join(', ')}`}>
          {datos.serie.map((d, i) => (
            <div key={d.dia} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              {d.visitas > 0 && <span className="text-[0.6875rem] font-semibold text-[var(--text-secondary)]">{d.visitas}</span>}
              <motion.div
                className="w-full max-w-8 rounded-t-md bg-[var(--brand-plum)]"
                initial={{ height: 0 }}
                animate={{ height: `${Math.max(d.visitas > 0 ? 4 : 1, (d.visitas / maxSerie) * 100)}%` }}
                transition={{ duration: 0.6, ease: EASE, delay: 0.2 + i * 0.03 }}
                style={{ opacity: d.visitas > 0 ? 1 : 0.2 }}
              />
              <span className={`size-1.5 rounded-full ${d.checkouts > 0 ? 'bg-[var(--accent)]' : 'bg-transparent'}`} />
            </div>
          ))}
        </div>
        {datos.serie.length <= 8 && (
          <div className="mt-2 flex gap-1">
            {datos.serie.map((d) => (
              <span key={d.dia} className="min-w-0 flex-1 truncate text-center text-[0.6875rem] text-[var(--text-tertiary)]">
                {new Date(`${d.dia}T12:00:00`).toLocaleDateString('es', { day: 'numeric', month: 'short' })}
              </span>
            ))}
          </div>
        )}
      </motion.section>

      <motion.section {...entra(3)} className="mt-6 grid gap-4 md:grid-cols-2" aria-label="Recorridos">
        <Embudo titulo="Cuaderno" pasos={datos.embudo.filter((p) => p.embudo === 'cuaderno')} cierre={s.cuaderno_conectado ? { nombre: 'Compraron', n: datos.ventas.filter((v) => v.producto !== 'mi_refugio').reduce((a, v) => a + v.ventas, 0) } : null} />
        <Embudo titulo="App Mi Refugio" pasos={datos.embudo.filter((p) => p.embudo === 'app')} cierre={{ nombre: 'Empezaron la prueba (Hotmart)', n: datos.pruebas.iniciadas }} />
      </motion.section>

      <motion.section {...entra(4)} className="tarjeta-3d mt-6 p-5" aria-labelledby="t-canales">
        <h2 id="t-canales" className="text-[1.0625rem] font-semibold text-[var(--text-primary)]">
          De dónde llegan
        </h2>
        {datos.canales.length === 0 ? (
          <p className="mt-3 text-[0.9375rem] text-[var(--text-secondary)]">Todavía no hay visitas en este periodo.</p>
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-[0.875rem]">
              <thead>
                <tr className="text-[0.75rem] text-[var(--text-tertiary)]">
                  <th scope="col" className="py-2 pr-2 font-semibold">Canal</th>
                  <th scope="col" className="py-2 pr-2 text-right font-semibold">Visitas</th>
                  <th scope="col" className="py-2 pr-2 text-right font-semibold">Al pago</th>
                  <th scope="col" className="py-2 text-right font-semibold">Ventas</th>
                </tr>
              </thead>
              <tbody>
                {datos.canales.map((c) => (
                  <tr key={c.canal} className="border-t border-[var(--border-sand)]">
                    <th scope="row" className="py-3 pr-2 font-medium text-[var(--text-primary)]">{nombreCanal(c.canal)}</th>
                    <td className="py-3 pr-2 text-right tabular-nums">{fmtNum(c.visitas)}</td>
                    <td className="py-3 pr-2 text-right tabular-nums">{fmtNum(c.checkouts)}</td>
                    <td className="py-3 text-right font-semibold tabular-nums text-[var(--brand-plum)]">{fmtNum(c.ventas)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.section>

      <motion.section {...entra(5)} className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="tarjeta-3d p-5">
          <h2 className="text-[1.0625rem] font-semibold text-[var(--text-primary)]">Dinero</h2>
          <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">Lo que pagaron tus clientas, antes de la comisión de Hotmart. Cada moneda va aparte.</p>
          {datos.ventas.length === 0 ? (
            <p className="mt-4 text-[0.9375rem] text-[var(--text-secondary)]">Sin ventas confirmadas en este periodo.</p>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {datos.ventas.map((v) => (
                <li key={`${v.producto}-${v.moneda}`} className="flex items-baseline justify-between gap-3 border-t border-[var(--border-sand)] pt-3 first:border-0 first:pt-0">
                  <span className="min-w-0 text-[0.9375rem] text-[var(--text-primary)]">
                    {NOMBRE_PRODUCTO[v.producto] ?? v.producto}
                    <span className="block text-[0.8125rem] text-[var(--text-secondary)]">
                      {fmtNum(v.ventas)} {v.ventas === 1 ? 'venta' : 'ventas'}
                      {v.reembolsos > 0 && ` · ${v.reembolsos} reembolso${v.reembolsos === 1 ? '' : 's'} (${fmtDinero(v.reembolsado, v.moneda)})`}
                    </span>
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-[1.375rem] font-bold text-[var(--text-primary)] tabular-nums">
                    {fmtDinero(v.bruto, v.moneda)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="tarjeta-3d p-5">
          <h2 className="text-[1.0625rem] font-semibold text-[var(--text-primary)]">Suscripciones de la app hoy</h2>
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
            <Dato nombre="Pagando (mensual)" n={datos.suscripciones.activas_mensual} />
            <Dato nombre="Pagando (anual)" n={datos.suscripciones.activas_anual} />
            <Dato nombre="En prueba gratis" n={datos.suscripciones.en_prueba} />
            <Dato nombre="Pago atrasado" n={datos.suscripciones.pago_atrasado} alerta />
            <Dato nombre="Cancelaron (aún con acceso)" n={datos.suscripciones.canceladas_con_acceso} />
            <Dato nombre="Cancelaron la prueba" n={datos.pruebas.canceladas_antes_de_cobro} />
          </dl>
          <p className="mt-4 border-t border-[var(--border-sand)] pt-3 text-[0.8125rem] text-[var(--text-secondary)]">
            Uso en el periodo: {fmtNum(datos.uso.dias_con_visita_al_refugio)} visitas al refugio · {fmtNum(datos.uso.pasos_completados)} pasos completados
          </p>
        </div>
      </motion.section>

      <motion.section {...entra(6)} className="tarjeta-3d mt-6 p-5" aria-labelledby="t-salud">
        <h2 id="t-salud" className="text-[1.0625rem] font-semibold text-[var(--text-primary)]">
          ¿Los números son confiables?
        </h2>
        <ul className="mt-3 flex flex-col gap-2 text-[0.875rem] text-[var(--text-primary)]">
          <Salud ok={!!s.ultimo_evento} texto={`Última visita medida: ${haceCuanto(s.ultimo_evento)}`} />
          <Salud ok={!!s.ultimo_aviso_hotmart} texto={`Último aviso de Hotmart: ${haceCuanto(s.ultimo_aviso_hotmart)}`} />
          <Salud ok={s.avisos_hotmart_con_error === 0} texto={s.avisos_hotmart_con_error === 0 ? 'Avisos de Hotmart sin errores' : `${s.avisos_hotmart_con_error} aviso(s) de Hotmart con error en el periodo: avísame para revisarlo`} />
          <Salud ok texto={`${fmtNum(s.eventos_qa_excluidos)} visitas de prueba excluidas (las tuyas y las mías)`} />
          <Salud ok={s.correos_enviados >= 0} texto={`${fmtNum(s.correos_enviados)} ${s.correos_enviados === 1 ? 'correo automático enviado' : 'correos automáticos enviados'}`} />
        </ul>
        <p className="mt-4 text-[0.8125rem] leading-relaxed text-[var(--text-secondary)]">
          Tus compras de prueba no cuentan como ventas. Para que tus propias visitas no cuenten, entra a tu web una vez con{' '}
          <Link href="/?qa=1" className="font-semibold text-[var(--brand-plum)] underline underline-offset-4">
            este enlace
          </Link>{' '}
          desde tu celular y tu computadora.
        </p>
      </motion.section>
    </>
  );
}

function Kpi({ titulo, valor, antes, ayuda, destacado }: { titulo: string; valor: number; antes: number; ayuda: string; destacado?: boolean }) {
  const dif = valor - antes;
  return (
    <div className={`tarjeta-3d flex flex-col p-4 ${destacado ? 'borde-degrade' : ''}`} title={ayuda}>
      <span className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">{titulo}</span>
      <span className={`mt-1 font-[family-name:var(--font-display)] text-[2.25rem] leading-none font-bold tabular-nums ${destacado ? 'text-[var(--brand-plum)]' : 'text-[var(--text-primary)]'}`}>
        <Contador valor={valor} />
      </span>
      <span className="mt-2 flex items-center gap-1 text-[0.75rem] text-[var(--text-secondary)]">
        {antes === 0 && valor === 0 ? (
          'Igual que antes'
        ) : (
          <>
            {dif >= 0 ? <ArrowUpRight className="size-3.5" aria-hidden /> : <ArrowDownRight className="size-3.5" aria-hidden />}
            {antes} el periodo anterior
          </>
        )}
      </span>
    </div>
  );
}

function Embudo({ titulo, pasos, cierre }: { titulo: string; pasos: Paso[]; cierre: { nombre: string; n: number } | null }) {
  const filas = [...pasos.map((p) => ({ nombre: NOMBRE_PASO[p.clave] ?? p.clave, n: p.actual })), ...(cierre ? [cierre] : [])];
  const base = Math.max(1, filas[0]?.n ?? 1);
  return (
    <div className="tarjeta-3d p-5">
      <h2 className="text-[1.0625rem] font-semibold text-[var(--text-primary)]">Recorrido: {titulo}</h2>
      <ol className="mt-4 flex flex-col gap-3">
        {filas.map((f, i) => {
          const crudo = i > 0 ? pct(f.n, filas[i - 1].n) : null;
          // Algunas llegan a un paso sin pasar por el anterior (enlace directo): no mostramos más de 100.
          const deAntes = crudo !== null && crudo <= 100 ? crudo : null;
          return (
            <li key={f.nombre}>
              <div className="flex items-baseline justify-between gap-3 text-[0.875rem]">
                <span className="min-w-0 text-[var(--text-primary)]">{f.nombre}</span>
                <span className="shrink-0 font-semibold tabular-nums text-[var(--text-primary)]">
                  {fmtNum(f.n)}
                  {deAntes !== null && <span className="ml-1 font-normal text-[var(--text-tertiary)]">({deAntes}%)</span>}
                </span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[var(--surface-2)]">
                <motion.div
                  className="h-full rounded-full bg-[var(--brand-plum)]"
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(100, (f.n / base) * 100)}%` }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.2 + i * 0.06 }}
                />
              </div>
            </li>
          );
        })}
      </ol>
      {!cierre && <p className="mt-4 text-[0.8125rem] text-[var(--text-secondary)]">Las compras del cuaderno aparecerán aquí cuando conectemos su aviso en Hotmart.</p>}
      <p className="mt-3 text-[0.75rem] text-[var(--text-tertiary)]">Entre paréntesis: cuántas de cada 100 del paso anterior siguieron.</p>
    </div>
  );
}

function Dato({ nombre, n, alerta }: { nombre: string; n: number; alerta?: boolean }) {
  return (
    <div>
      <dt className="text-[0.8125rem] text-[var(--text-secondary)]">{nombre}</dt>
      <dd className={`font-[family-name:var(--font-display)] text-[1.5rem] font-bold tabular-nums ${alerta && n > 0 ? 'text-[var(--error)]' : 'text-[var(--text-primary)]'}`}>{fmtNum(n)}</dd>
    </div>
  );
}

function Salud({ ok, texto }: { ok: boolean; texto: string }) {
  return (
    <li className="flex items-start gap-2">
      {ok ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[var(--brand-plum)]" aria-hidden /> : <AlertTriangle className="mt-0.5 size-4 shrink-0 text-[var(--error)]" aria-hidden />}
      <span>{texto}</span>
    </li>
  );
}
