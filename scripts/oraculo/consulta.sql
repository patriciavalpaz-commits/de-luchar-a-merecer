-- Lector de números del ORÁCULO (De Luchar a Merecer). SOLO LECTURA: un único SELECT, nada de insert/update/delete.
-- Se corre con la herramienta de Supabase (execute_sql) sobre el proyecto "de-luchar-a-merecer" (dhgwwppfhhpdutsebwuz).
-- Por defecto mide los ÚLTIMOS 7 DÍAS COMPLETOS (hasta ayer, hora de Bogotá). Para otro período cambia SOLO el
-- bloque "params" por fechas fijas, ej.: timestamptz '2026-12-14 00:00 America/Bogota' (hasta = día SIGUIENTE al último).
-- Devuelve totales: nunca correos, nombres ni ids de personas.
--
-- Filas por enlace (origen = ?origen / utm_source / sck, primer toque; "(directo)" = sin enlace con origen):
--   visitas (landing_vista) · fueron_a_pagar_cuaderno (checkout_iniciado del cuaderno) · llegaron_a_la_app (bienvenida_vista)
--   · empezaron / terminaron (onboarding) · vieron_planes (paywall_visto) · fueron_a_pagar_app (checkout_iniciado de Mi Refugio)
-- Última fila "(Mi Refugio, total)": pruebas nuevas, pagos, ingresos USD y reembolsos de la app en el período. Va SIN
-- enlace porque las ventas de Hotmart no traen el origen a esta base.
-- ⚠️ Las ventas del CUADERNO (US$12) y del Kit (US$5) NO están en esta base: salen del reporte de ventas de Hotmart,
-- columna "sck" (= el mismo origen). Pídele a la dueña la captura.
-- Se excluyen los eventos de prueba (es_qa).
with params as (
  select
    (date_trunc('day', now() at time zone 'America/Bogota') - interval '7 days') at time zone 'America/Bogota' as desde,
    date_trunc('day', now() at time zone 'America/Bogota') at time zone 'America/Bogota' as hasta
),
ev as (
  select coalesce(nullif(e.origen, ''), '(directo)') as origen, e.nombre, e.sesion, e.props
  from public.eventos e, params p
  where e.creado_en >= p.desde and e.creado_en < p.hasta and not e.es_qa
),
embudo as (
  select origen,
    count(distinct sesion) filter (where nombre = 'landing_vista')                                         as visitas,
    count(distinct sesion) filter (where nombre = 'checkout_iniciado' and props->>'producto' = 'cuaderno')   as fueron_a_pagar_cuaderno,
    count(distinct sesion) filter (where nombre = 'bienvenida_vista')                                      as llegaron_a_la_app,
    count(distinct sesion) filter (where nombre = 'onboarding_iniciado')                                   as empezaron,
    count(distinct sesion) filter (where nombre = 'onboarding_completado')                                 as terminaron,
    count(distinct sesion) filter (where nombre = 'paywall_visto')                                         as vieron_planes,
    count(distinct sesion) filter (where nombre = 'checkout_iniciado' and props->>'producto' = 'mi_refugio') as fueron_a_pagar_app
  from ev group by origen
),
app as (
  select
    (select count(*) from public.accesos a, params p
       where a.creado_en >= p.desde and a.creado_en < p.hasta and a.transaccion <> 'CUENTA-DE-LA-DUENA'
         and a.prueba_hasta is not null)                                                        as pruebas_nuevas,
    count(*) filter (where g.tipo = 'venta' and coalesce(g.monto, 0) > 0)                       as pagos,
    round(coalesce(sum(g.monto) filter (where g.tipo = 'venta' and g.monto > 0 and g.moneda = 'USD'), 0), 2) as ingresos_usd,
    count(*) filter (where g.tipo in ('reembolso', 'contracargo'))                              as reembolsos
  from public.pagos g, params p
  where g.ocurrido_en >= p.desde and g.ocurrido_en < p.hasta
)
select origen, split_part(origen, '_', 1) as canal,
  visitas, fueron_a_pagar_cuaderno, llegaron_a_la_app, empezaron, terminaron, vieron_planes, fueron_a_pagar_app,
  null::bigint as pruebas_nuevas_app, null::bigint as pagos_app, null::numeric as ingresos_app_usd, null::bigint as reembolsos_app
from embudo
union all
select '(Mi Refugio, total)', 'app', null, null, null, null, null, null, null,
  pruebas_nuevas, pagos, ingresos_usd, reembolsos
from app
order by fueron_a_pagar_cuaderno desc nulls last, visitas desc nulls last;
