'use client';

// Secciones de lectura del panel: Resumen, Ventas, Uso, Canales y Salud. Cada una responde UNA
// pregunta de la dueña; los números vienen de panel_mes() y lo que no existe dice "Sin datos".

import { AvisoTarjeta, BarraFila, CifraViva, Columnas, Dato, IrA, Kpi, SinDatos, Tarjeta, TodoEnOrden } from './ui';
import {
  avisos,
  churn,
  fechaCorta,
  fmtDinero,
  fmtNum,
  gananciaReal,
  haceCuanto,
  ingresoMensualFijo,
  ltv,
  NOMBRE_PRODUCTO,
  nombreCanal,
  nombreMes,
  pagando,
  pct,
  type DatosPanel,
  type Seccion,
} from './tipos';

const NOMBRE_PASO: Record<string, string> = {
  landing: 'Visitaron la página del cuaderno',
  checkout_cuaderno: 'Tocaron "comprar" el cuaderno',
  bienvenida: 'Abrieron la prueba de la app',
  onboarding: 'Empezaron las preguntas',
  onboarding_fin: 'Terminaron las preguntas',
  paywall: 'Vieron planes y precios',
  checkout_app: 'Tocaron "empezar prueba"',
};

function paso(d: DatosPanel, c: string) {
  return d.embudo.find((p) => p.clave === c) ?? { clave: c, embudo: 'app' as const, actual: 0, anterior: 0 };
}

// ─────────────────────────── RESUMEN ───────────────────────────
export function Resumen({ d, onIr }: { d: DatosPanel; onIr: (s: Seccion) => void }) {
  const lista = avisos(d);
  const urgentes = lista.filter((a) => a.tono === 'mal');
  const otros = lista.filter((a) => a.tono !== 'mal');
  const g = gananciaReal(d);
  const ventas = d.dinero.por_moneda.reduce((s, m) => s + m.ventas, 0);
  const visitas = paso(d, 'landing').actual + paso(d, 'bienvenida').actual;
  const visitasAntes = paso(d, 'landing').anterior + paso(d, 'bienvenida').anterior;
  const conAcceso = pagando(d) + d.suscripciones.en_prueba + d.suscripciones.manuales + d.suscripciones.canceladas_con_acceso + d.suscripciones.pago_atrasado;
  const ahora = new Date();
  const hoy = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, '0')}-${String(ahora.getDate()).padStart(2, '0')}`;

  return (
    <div className="flex flex-col gap-6">
      {urgentes.length === 0 ? (
        <TodoEnOrden texto={otros.length > 0 ? `Nada urgente. Abajo ${otros.length === 1 ? 'hay 1 cosa' : `hay ${otros.length} cosas`} para revisar` : d.mes_en_curso ? 'Todo en orden este mes' : `Todo en orden en ${nombreMes(d.mes)}`} />
      ) : (
        <section aria-label="Avisos urgentes">
          <ul className="flex flex-col gap-3">
            {urgentes.map((a) => (
              <AvisoTarjeta key={a.que} a={a} onIr={onIr} />
            ))}
          </ul>
        </section>
      )}

      <Tarjeta titulo="¿Cuánto te quedó?" ayuda="Lo que pagaron tus clientas menos la comisión de Hotmart, afiliadas, impuestos y tus costos fijos." destacada>
        {g.length === 0 ? (
          <div className="mt-4">
            <SinDatos por={ventas > 0 ? 'Las ventas de este mes no traen el detalle de comisiones de Hotmart.' : 'Todavía no hay ventas este mes.'} />
          </div>
        ) : (
          g.map((x) => (
            <div key={x.moneda} className="mt-4">
              <p className="text-[0.9375rem] text-[var(--text-secondary)]">
                Facturaste <strong className="text-[var(--text-primary)]">{fmtDinero(x.facturado, x.moneda)}</strong> y te {x.limpio < 0 ? 'faltan' : 'quedaron limpios'}:
              </p>
              <p className={`mt-1 font-[family-name:var(--font-display)] text-[2.5rem] leading-none font-bold tabular-nums ${x.limpio < 0 ? 'text-[var(--error)]' : 'text-[var(--olive)]'}`}>
                <CifraViva valor={Math.abs(x.limpio)} formato={(n) => fmtDinero(n, x.moneda)} />
              </p>
              {x.margen !== null && <p className="mt-2 text-[0.875rem] font-semibold text-[var(--text-primary)]">Te quedas con {x.margen} de cada 100 que vendes</p>}
              <dl className="mt-4 grid max-w-md grid-cols-[1fr_auto] gap-x-4 gap-y-2 text-[0.875rem]">
                <Linea nombre="Comisión de Hotmart" valor={-x.hotmart} moneda={x.moneda} />
                <Linea nombre="Afiliadas" valor={-x.afiliados} moneda={x.moneda} />
                <Linea nombre="Impuestos" valor={x.impuestos === null ? null : -x.impuestos} moneda={x.moneda} />
                <Linea nombre="Costos fijos" valor={x.moneda === 'USD' ? (x.fijos === null ? null : -x.fijos) : undefined} moneda={x.moneda} />
                <Linea nombre="Anuncios" valor={x.moneda === 'USD' ? -(x.anuncios ?? 0) : undefined} moneda={x.moneda} />
              </dl>
              {x.faltan.length > 0 && (
                <div className="mt-3">
                  <p className="text-[0.8125rem] text-[var(--text-secondary)]">Aún sin descontar: {x.faltan.join(' y ')}. Escríbelos para ver la cifra exacta.</p>
                  <IrA seccion="costos" onIr={onIr}>Anotar mis costos</IrA>
                </div>
              )}
            </div>
          ))
        )}
      </Tarjeta>

      {otros.length > 0 && (
        <section aria-label="Avisos para revisar">
          <ul className="flex flex-col gap-3">
            {otros.map((a) => (
              <AvisoTarjeta key={a.que} a={a} onIr={onIr} />
            ))}
          </ul>
        </section>
      )}

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi titulo="Ventas" valor={ventas} antes={d.dinero.ventas_antes} ayuda="Cobros confirmados por Hotmart" />
        <Kpi titulo="Ingreso fijo al mes" valor={pagando(d) > 0 ? ingresoMensualFijo(d) : null} formato={(n) => fmtDinero(n)} sinDatos="Aún nadie paga la suscripción" ayuda="Suscripciones activas, a precio normal" i={1} />
        <Kpi dosLineas titulo="Clientas con acceso" valor={conAcceso} ayuda="Pagando, en prueba o con acceso a mano" i={2} />
        <Kpi dosLineas titulo="Visitas" valor={visitas} antes={visitasAntes} ayuda="Personas distintas en tu web" i={3} />
      </div>

      <Tarjeta titulo={`Visitas por día · ${nombreMes(d.mes)}`} ayuda="El punto dorado marca los días con alguna venta.">
        <div className="mt-5">
          <Columnas
            datos={d.serie.map((s) => ({ clave: s.dia, valor: s.visitas, marca: s.ventas > 0 }))}
            resaltar={hoy}
            etiquetaEje={(c, i) => ((i % 7 === 0 && i < d.serie.length - 4) || i === d.serie.length - 1 ? fechaCorta(c) : null)}
            descripcion={`Visitas por día en ${nombreMes(d.mes)}`}
          />
        </div>
      </Tarjeta>
    </div>
  );
}

function Linea({ nombre, valor, moneda }: { nombre: string; valor: number | null | undefined; moneda: string }) {
  if (valor === undefined) return null;
  return (
    <>
      <dt className="text-[var(--text-secondary)]">{nombre}</dt>
      <dd className="text-right font-semibold tabular-nums text-[var(--text-primary)]">{valor === null ? <span className="font-normal text-[var(--text-tertiary)]">Sin datos</span> : fmtDinero(valor === 0 ? 0 : valor, moneda)}</dd>
    </>
  );
}

// ─────────────────────────── VENTAS ───────────────────────────
export function Ventas({ d }: { d: DatosPanel }) {
  const s = d.suscripciones;
  const c = churn(d);
  const aPago = pct(s.pruebas_a_pago, s.pruebas_terminadas);
  const maxMes = Math.max(...d.dinero.meses.map((m) => m.ventas));
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi dosLineas titulo="Pruebas gratis nuevas" valor={s.pruebas_iniciadas} antes={s.pruebas_iniciadas_antes} />
        <Kpi dosLineas i={1} titulo="De prueba a pago" valor={aPago} formato={(n) => `${n}%`} sinDatos="Ninguna prueba terminó todavía este mes" ayuda={`${s.pruebas_a_pago} de ${s.pruebas_terminadas} pruebas terminadas`} />
        <Kpi dosLineas i={2} subirEsMalo titulo="Se fueron porque quisieron" valor={c.voluntario} antes={s.cancelo_voluntario_antes} ayuda="Cancelaron la suscripción" />
        <Kpi dosLineas i={3} subirEsMalo titulo="Se les cayó el pago" valor={c.involuntario} antes={s.pago_fallido_antes} ayuda="Tarjeta rechazada o pago no concretado" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Tarjeta titulo="Dinero que entró" ayuda="Lo que pagaron, antes de comisiones. Cada moneda va aparte.">
          {d.dinero.por_moneda.length === 0 ? (
            <div className="mt-4"><SinDatos por="Todavía no hay ventas este mes." /></div>
          ) : (
            <ul className="mt-4 flex flex-col gap-3">
              {d.dinero.por_moneda.map((m) => (
                <li key={m.moneda} className="flex items-baseline justify-between gap-3 border-t border-[var(--border-sand)] pt-3 first:border-0 first:pt-0">
                  <span className="text-[0.875rem] text-[var(--text-secondary)]">
                    {fmtNum(m.ventas)} {m.ventas === 1 ? 'venta' : 'ventas'}
                    {m.reembolsos > 0 && ` · ${m.reembolsos} reembolso${m.reembolsos === 1 ? '' : 's'} (${fmtDinero(m.reembolsado, m.moneda)})`}
                  </span>
                  <span className="font-[family-name:var(--font-display)] text-[1.75rem] font-bold tabular-nums"><CifraViva valor={m.bruto} formato={(n) => fmtDinero(n, m.moneda)} /></span>
                </li>
              ))}
            </ul>
          )}
          {d.dinero.por_producto.length > 0 && (
            <ul className="mt-5 flex flex-col gap-3">
              {d.dinero.por_producto.map((p, i) => (
                <BarraFila key={p.producto} nombre={NOMBRE_PRODUCTO[p.producto] ?? p.producto} valor={p.ventas} max={Math.max(...d.dinero.por_producto.map((x) => x.ventas), 1)} i={i} />
              ))}
            </ul>
          )}
        </Tarjeta>

        <Tarjeta titulo="Suscripciones hoy" ayuda="Estado actual de la app, sin contar tus cuentas de prueba.">
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
            <Dato nombre="Pagando (mensual)" valor={fmtNum(s.activas_mensual)} />
            <Dato nombre="Pagando (anual)" valor={fmtNum(s.activas_anual)} />
            <Dato nombre="En prueba gratis" valor={fmtNum(s.en_prueba)} />
            <Dato nombre="Pago atrasado" valor={fmtNum(s.pago_atrasado)} alerta={s.pago_atrasado > 0} />
            <Dato nombre="Cancelaron (aún entran)" valor={fmtNum(s.canceladas_con_acceso)} />
            <Dato nombre="Acceso dado a mano" valor={fmtNum(s.manuales)} />
          </dl>
          <p className="mt-4 border-t border-[var(--border-sand)] pt-3 text-[0.8125rem] text-[var(--text-secondary)]">
            Cancelaciones del mes: {c.tasa === null ? 'Sin datos (aún nadie paga)' : `${c.tasa} de cada 100 que pagaban`} · Reembolsos: {fmtNum(s.reembolsos)}
          </p>
        </Tarjeta>
      </div>

      <Tarjeta titulo="Ventas por mes" ayuda="Últimos 6 meses. El mes que estás mirando va en dorado.">
        <div className="mt-5">
          {maxMes === 0 ? (
            <SinDatos por="Todavía no hay ventas registradas en estos meses." />
          ) : (
            <Columnas
              datos={d.dinero.meses.map((m) => ({ clave: m.mes, valor: m.ventas }))}
              resaltar={d.mes}
              alto="h-32"
              etiquetaEje={(c) => nombreMes(c, false)}
              descripcion="Ventas de los últimos 6 meses"
            />
          )}
        </div>
      </Tarjeta>
    </div>
  );
}

// ─────────────────────────── USO ───────────────────────────
export function Uso({ d }: { d: DatosPanel }) {
  const u = d.usuarias;
  const activacion = pct(u.activadas, u.nuevas);
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Kpi dosLineas titulo="Usaron la app (7 días)" valor={u.activas_7d} ayuda={`De ${fmtNum(u.con_cuenta)} con cuenta`} />
        <Kpi dosLineas i={1} titulo="Usaron la app (30 días)" valor={u.activas_30d} ayuda="Entraron al menos una vez" />
        <Kpi dosLineas i={2} titulo="Empezaron este mes" valor={u.nuevas} ayuda="Crearon su cuenta este mes" />
        <Kpi dosLineas i={3} titulo="Hicieron su primer paso" valor={activacion} formato={(n) => `${n}%`} sinDatos="Nadie empezó este mes" ayuda={`${u.activadas} de ${u.nuevas} nuevas`} />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Tarjeta titulo="¿Vuelven?" ayuda="De las que empezaron hace 1, 7 o 30 días: cuántas volvieron a entrar después.">
          <ul className="mt-4 flex flex-col gap-4">
            {u.retencion.map((r, i) => {
              const p = pct(r.volvieron, r.base);
              return p === null ? (
                <li key={r.dia} className="flex items-baseline justify-between gap-3 text-[0.875rem]">
                  <span>Día {r.dia}</span>
                  <span className="text-[var(--text-tertiary)]">Sin datos (aún nadie lleva {r.dia} {r.dia === 1 ? 'día' : 'días'})</span>
                </li>
              ) : (
                <BarraFila key={r.dia} nombre={`Día ${r.dia} · ${r.volvieron} de ${r.base}`} valor={p} max={100} etiqueta={`${p}%`} i={i} tono="oliva" />
              );
            })}
          </ul>
        </Tarjeta>
        <Tarjeta titulo="Lo que hicieron este mes">
          <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
            <Dato nombre="Pasos completados" valor={fmtNum(u.pasos_mes)} />
            <Dato nombre="Visitas al refugio" valor={fmtNum(u.visitas_refugio_mes)} />
          </dl>
        </Tarjeta>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Embudo d={d} embudo="cuaderno" titulo="Cómo avanzan: cuaderno" />
        <Embudo d={d} embudo="app" titulo="Cómo avanzan: prueba de la app" cierre={{ nombre: 'Empezaron la prueba (Hotmart)', n: d.suscripciones.pruebas_iniciadas }} />
      </div>
    </div>
  );
}

function Embudo({ d, embudo, titulo, cierre }: { d: DatosPanel; embudo: 'cuaderno' | 'app'; titulo: string; cierre?: { nombre: string; n: number } }) {
  const filas = [...d.embudo.filter((p) => p.embudo === embudo).map((p) => ({ nombre: NOMBRE_PASO[p.clave] ?? p.clave, n: p.actual })), ...(cierre ? [cierre] : [])];
  const base = Math.max(1, filas[0]?.n ?? 1);
  return (
    <Tarjeta titulo={titulo} ayuda="Entre paréntesis: de cada 100 del paso anterior, cuántas siguieron.">
      <ul className="mt-4 flex flex-col gap-3">
        {filas.map((f, i) => {
          const crudo = i > 0 ? pct(f.n, filas[i - 1].n) : null;
          const seguir = crudo !== null && crudo <= 100 ? ` (${crudo}%)` : '';
          return <BarraFila key={f.nombre} nombre={f.nombre} valor={f.n} max={base} etiqueta={`${fmtNum(f.n)}${seguir}`} i={i} />;
        })}
      </ul>
    </Tarjeta>
  );
}

// ─────────────────────────── CANALES ───────────────────────────
export function Canales({ d }: { d: DatosPanel }) {
  const valor = ltv(d);
  const moneda = d.ltv.moneda ?? 'USD';
  const precioMes = pagando(d) > 0 ? ingresoMensualFijo(d) / pagando(d) : null;
  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Kpi dosLineas titulo="Lo que deja cada clienta" valor={valor} formato={(n) => fmtDinero(n, moneda)} sinDatos="Aún no hay pagos con detalle de comisión" ayuda="Promedio neto de la app, hasta hoy" />
        <Kpi dosLineas i={1} titulo="Clientas que pagaron" valor={d.ltv.clientas_que_pagaron} ayuda="La app, desde el inicio" />
        <Kpi i={2} className="col-span-2 md:col-span-1" titulo="No sabemos de dónde llegaron" valor={pct(d.salud.sesiones_sin_canal, d.salud.sesiones)} formato={(n) => `${n}%`} sinDatos="Sin visitas este mes" ayuda="Visitas sin enlace de origen. Comparte los enlaces que preparamos para cada red" />
      </div>

      <Tarjeta titulo="De dónde llegan y cuánto dejan" ayuda={`${nombreMes(d.mes)}. "Gasto" es lo que anotaste en Costos para ese canal.`}>
        {d.canales.length === 0 ? (
          <div className="mt-4"><SinDatos por="Todavía no hay visitas este mes." /></div>
        ) : (
          <ul className="mt-4 flex flex-col divide-y divide-[var(--border-sand)]">
            {d.canales.map((k) => {
              const cac = k.gasto && k.clientas > 0 ? k.gasto / k.clientas : null;
              const ratio = cac && valor ? valor / cac : null;
              const payback = cac && precioMes ? cac / precioMes : null;
              const gana = k.gasto != null && k.neto != null ? k.neto - k.gasto : null;
              return (
                <li key={k.canal} className="py-3 first:pt-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="min-w-0 font-semibold text-[var(--text-primary)]">{nombreCanal(k.canal)}</span>
                    <span className="shrink-0 text-[0.875rem] font-semibold tabular-nums text-[var(--brand-plum)]">
                      {k.ventas} {k.ventas === 1 ? 'venta' : 'ventas'}
                    </span>
                  </div>
                  <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)] tabular-nums">
                    {fmtNum(k.visitas)} visitas · {fmtNum(k.checkouts)} al pago
                    {k.neto != null && ` · dejó ${fmtDinero(k.neto, moneda)}`}
                    {k.gasto != null && ` · gasto ${fmtDinero(k.gasto)}`}
                  </p>
                  {(cac !== null || gana !== null) && (
                    <p className={`mt-1 text-[0.8125rem] tabular-nums ${ratio !== null && ratio < 1 ? 'text-[var(--error)]' : 'text-[var(--text-primary)]'}`}>
                      {cac !== null && valor !== null && `Cada clienta te costó ${fmtDinero(cac)} y deja ${fmtDinero(valor, moneda)}: `}
                      {ratio !== null &&
                        (ratio < 1
                          ? 'hoy pierdes dinero en este canal.'
                          : ratio >= 3
                            ? `canal sano${payback !== null ? `, recuperas lo gastado en ${payback < 1 ? 'menos de 1 mes' : `${Math.ceil(payback)} meses`}` : ''}.`
                            : 'ganas, pero poco (lo sano es que deje 3 veces lo que cuesta).')}
                      {gana !== null && ` Este mes ${gana < 0 ? `perdiste ${fmtDinero(Math.abs(gana), moneda)}` : `ganaste ${fmtDinero(gana, moneda)}`}.`}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-3 text-[0.75rem] text-[var(--text-tertiary)]">Sin gasto anotado, el costo por clienta dice «Sin datos»: hoy tu tráfico es orgánico (gratis).</p>
      </Tarjeta>
    </div>
  );
}

// ─────────────────────────── SALUD ───────────────────────────
const NOMBRE_ACCION: Record<string, string> = {
  dar_acceso: 'Diste acceso',
  cambiar_acceso: 'Cambiaste el acceso',
  dar_acceso_omitido: 'No hizo falta dar acceso (ya pagaba)',
  quitar_acceso: 'Quitaste el acceso',
  correo_acceso: 'Se envió el correo de acceso',
  correo_acceso_fallo: 'Falló el correo de acceso',
  reenviar_acceso: 'Reenviaste el correo de acceso',
  reenviar_acceso_fallo: 'Falló el reenvío del correo',
  guardar_ajustes: 'Guardaste tus costos',
  guardar_gasto: 'Anotaste un gasto por canal',
};

const DONDE_ERROR: Record<'navegador' | 'pagina' | 'servidor', string> = {
  navegador: 'en el teléfono o computadora de alguien',
  pagina: 'una página no cargó',
  servidor: 'en el servidor',
};

export function Salud({ d }: { d: DatosPanel }) {
  const s = d.salud;
  const errores = d.errores_web;
  const lineas: { ok: boolean | null; texto: string }[] = [
    { ok: !!s.ultimo_evento, texto: `Última visita medida: ${haceCuanto(s.ultimo_evento)}` },
    { ok: !!s.ultimo_aviso_hotmart, texto: `Último aviso de Hotmart: ${haceCuanto(s.ultimo_aviso_hotmart)}` },
    { ok: s.hotmart_errores_7d === 0, texto: s.hotmart_errores_7d === 0 ? 'Avisos de Hotmart sin errores esta semana' : `${s.hotmart_errores_7d} aviso(s) de Hotmart con error esta semana` },
    { ok: s.productos_unicos_conectados > 0, texto: s.productos_unicos_conectados > 0 ? 'Cuaderno y kit conectados a Hotmart' : 'Cuaderno y kit aún sin conectar a Hotmart' },
    { ok: true, texto: `${fmtNum(s.correos_mes)} ${s.correos_mes === 1 ? 'correo automático enviado' : 'correos automáticos enviados'} este mes` },
    errores == null
      ? { ok: null, texto: 'Errores técnicos de la web: Sin datos (no pude leer el registro)' }
      : errores.total === 0
        ? { ok: true, texto: 'La web no tuvo errores técnicos este mes' }
        : { ok: false, texto: `${fmtNum(errores.total)} ${errores.total === 1 ? 'error técnico' : 'errores técnicos'} de la web este mes (${fmtNum(errores.distintos)} ${errores.distintos === 1 ? 'distinto' : 'distintos'})` },
  ];
  return (
    <div className="flex flex-col gap-6">
      <Tarjeta titulo="¿Todo funciona?">
        <ul className="mt-3 flex flex-col gap-2 text-[0.875rem]">
          {lineas.map((l) => (
            <li key={l.texto} className="flex items-start gap-2">
              <span className={`mt-1.5 size-2 shrink-0 rounded-full ${l.ok === null ? 'bg-[var(--text-tertiary)]' : l.ok ? 'bg-[var(--olive)]' : 'bg-[var(--error)]'}`} aria-hidden />
              <span>
                <span className="sr-only">{l.ok === null ? 'Sin datos: ' : l.ok ? 'Bien: ' : 'Revisar: '}</span>
                {l.texto}
              </span>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <div className="grid gap-4 md:grid-cols-2">
        <Tarjeta titulo="Últimos problemas con Hotmart" ayuda="Avisos rechazados o con error (los más recientes).">
          {s.hotmart_errores_recientes.length === 0 ? (
            <p className="mt-3 text-[0.875rem] text-[var(--text-secondary)]">Ninguno. Todo llegó bien.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2 text-[0.8125rem]">
              {s.hotmart_errores_recientes.map((e) => (
                <li key={e.fecha} className="border-t border-[var(--border-sand)] pt-2 first:border-0 first:pt-0">
                  <span className="font-semibold">{fechaCorta(e.fecha)}</span> · {e.resultado === 'no_autorizado' ? 'llegó sin la clave de Hotmart' : e.resultado === 'invalido' ? 'aviso incompleto' : 'error al procesar'}
                  {e.detalle && <span className="block break-words text-[var(--text-tertiary)]">{e.detalle}</span>}
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
        <Tarjeta titulo="Lo que hiciste en el panel" ayuda="Registro de cada acción, con fecha.">
          {s.acciones_recientes.length === 0 ? (
            <p className="mt-3 text-[0.875rem] text-[var(--text-secondary)]">Todavía no hiciste cambios desde el panel.</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2 text-[0.8125rem]">
              {s.acciones_recientes.map((a) => (
                <li key={`${a.fecha}-${a.accion}`} className="border-t border-[var(--border-sand)] pt-2 first:border-0 first:pt-0">
                  <span className="font-semibold">{fechaCorta(a.fecha)}</span> · {NOMBRE_ACCION[a.accion] ?? a.accion}
                  {a.email && <span className="block break-all text-[var(--text-secondary)]">{a.email}</span>}
                </li>
              ))}
            </ul>
          )}
        </Tarjeta>
      </div>

      <Tarjeta titulo="Errores técnicos de la web" ayuda="Fallos que vio alguna visitante o clienta, agrupados (los 5 más recientes del mes). Se anotan solos.">
        {errores == null ? (
          <div className="mt-3"><SinDatos por="No pude leer el registro de errores. Toca «Actualizar» en un momento." /></div>
        ) : errores.recientes.length === 0 ? (
          <p className="mt-3 text-[0.875rem] text-[var(--text-secondary)]">Ninguno este mes. Si alguna vez falla algo, aparece aquí solo, sin que nadie te avise.</p>
        ) : (
          <>
            <p className="mt-3 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
              Si un error se repite muchas veces, o aparece en una página que empieza con /app (donde entran tus clientas), avísale a quien te ayuda con la web y pásale lo que dice aquí.
            </p>
            <ul className="mt-3 flex flex-col gap-2 text-[0.8125rem]">
              {errores.recientes.map((e) => (
                <li key={`${e.fecha}-${e.mensaje}`} className="border-t border-[var(--border-sand)] pt-2 first:border-0 first:pt-0">
                  <span className="font-semibold">{fechaCorta(e.fecha)}</span> · {DONDE_ERROR[e.donde]}
                  {e.veces > 1 && <> · <span className="font-semibold">{fmtNum(e.veces)} veces</span></>}
                  {e.ruta && <span className="block break-words text-[var(--text-secondary)]">Página: {e.ruta}</span>}
                  <span className="block break-words text-[var(--text-tertiary)]">{e.mensaje}</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </Tarjeta>

      <Tarjeta titulo="Costo de inteligencia artificial">
          <p className="mt-3 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">No aplica: tu app no usa inteligencia artificial de pago. La guía con la que hablan tus clientas se abre en otra página, así que no te genera costo aquí.</p>
      </Tarjeta>
    </div>
  );
}
