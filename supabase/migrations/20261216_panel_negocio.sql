-- PANEL DE NEGOCIO (21 + 40 + 60): ganancia real, churn, retención, canales, clientas y acciones manuales.
-- Todo lo que lee el navegador pasa por funciones que exigen es_admin(); las tablas nuevas tienen RLS
-- activo y ninguna política (nadie las lee directo).

-- 1) Comisiones reales que manda Hotmart en cada compra (data.commissions[]).
alter table public.pagos add column if not exists moneda_comision text;
alter table public.pagos add column if not exists total_comisiones numeric;   -- lo que pagó la clienta, en la moneda de las comisiones
alter table public.pagos add column if not exists comision_hotmart numeric;    -- MARKETPLACE
alter table public.pagos add column if not exists comision_afiliados numeric;  -- AFFILIATE + CO_PRODUCER
alter table public.pagos add column if not exists neto_productora numeric;     -- PRODUCER: lo que te paga Hotmart

-- 2) Accesos dados a mano desde el panel.
alter table public.accesos add column if not exists nombre text;
alter table public.accesos drop constraint if exists accesos_estado_check;
alter table public.accesos add constraint accesos_estado_check check (estado = any (array[
  'prueba', 'activa', 'atrasada', 'cancelada', 'vencida', 'reembolsada', 'contracargo', 'manual', 'revocada']));

-- 3) Ajustes del negocio que solo la dueña sabe (impuestos, costos fijos) y gasto por canal.
create table if not exists public.ajustes_negocio (
  clave text primary key check (clave in ('impuestos_pct', 'costo_vercel', 'costo_supabase', 'costo_resend', 'costo_dominio', 'costo_otros')),
  valor numeric not null check (valor >= 0),
  actualizado_en timestamptz not null default now()
);
alter table public.ajustes_negocio enable row level security;

create table if not exists public.gastos_canal (
  mes date not null check (extract(day from mes) = 1),
  canal text not null check (canal ~ '^[a-z0-9_-]{1,40}$'),
  monto_usd numeric not null check (monto_usd >= 0),
  actualizado_en timestamptz not null default now(),
  primary key (mes, canal)
);
alter table public.gastos_canal enable row level security;

-- 4) Bitácora de todo lo que se hace desde el panel.
create table if not exists public.acciones_admin (
  id bigint generated always as identity primary key,
  admin_email text not null,
  accion text not null,
  email text,
  detalle text,
  creado_en timestamptz not null default now()
);
alter table public.acciones_admin enable row level security;
create index if not exists acciones_admin_creado_idx on public.acciones_admin (creado_en desc);

-- 5) El acceso manual también abre la app.
create or replace function public.mi_acceso()
 returns table(estado text, plan text, con_acceso boolean, acceso_hasta timestamptz, prueba_hasta timestamptz)
 language sql stable set search_path to ''
as $function$
  select a.estado, a.plan,
         case
           when a.estado in ('prueba','activa') then true
           when a.estado = 'manual' then a.acceso_hasta is null or a.acceso_hasta > now()
           when a.estado in ('cancelada','atrasada') then coalesce(a.acceso_hasta > now(), false)
           else false
         end,
         a.acceso_hasta, a.prueba_hasta
  from public.accesos a
  where a.email = lower((select auth.jwt()) ->> 'email');
$function$;

-- 6) Webhook: guardar las comisiones reales. Se envuelve la función existente sin tocar su lógica.
create or replace function public.guardar_comisiones_hotmart(p jsonb)
 returns void language plpgsql set search_path to ''
as $function$
declare
  d jsonb := coalesce(p -> 'data', '{}'::jsonb);
  v_trans text := d -> 'purchase' ->> 'transaction';
  c jsonb := d -> 'commissions';
begin
  if v_trans is null or c is null or jsonb_typeof(c) <> 'array' or jsonb_array_length(c) = 0 then
    return;
  end if;
  update public.pagos pg set
    moneda_comision = x.moneda,
    total_comisiones = x.total,
    comision_hotmart = x.hotmart,
    comision_afiliados = x.afiliados,
    neto_productora = x.neto
  from (
    select max(e ->> 'currency_value') as moneda,
           sum((e ->> 'value')::numeric) as total,
           coalesce(sum((e ->> 'value')::numeric) filter (where upper(e ->> 'source') = 'MARKETPLACE'), 0) as hotmart,
           coalesce(sum((e ->> 'value')::numeric) filter (where upper(e ->> 'source') in ('AFFILIATE', 'CO_PRODUCER', 'COPRODUCER')), 0) as afiliados,
           coalesce(sum((e ->> 'value')::numeric) filter (where upper(e ->> 'source') = 'PRODUCER'), 0) as neto
    from jsonb_array_elements(c) e
    where (e ->> 'value') ~ '^-?[0-9]+(\.[0-9]+)?$'
  ) x
  where pg.transaccion = v_trans and pg.tipo = 'venta' and x.total is not null;
exception when others then
  -- Nunca romper el webhook por un formato inesperado de comisiones.
  return;
end;
$function$;
revoke all on function public.guardar_comisiones_hotmart(jsonb) from public, anon, authenticated;

-- La edge function llama a aplicar_evento_hotmart; se guarda la versión actual como _base y
-- aplicar_evento_hotmart pasa a ser: aplicar + guardar comisiones (misma firma, mismo resultado).
do $$
begin
  if not exists (select 1 from pg_proc where proname = 'aplicar_evento_hotmart_base' and pronamespace = 'public'::regnamespace) then
    alter function public.aplicar_evento_hotmart(jsonb) rename to aplicar_evento_hotmart_base;
  end if;
end $$;
revoke all on function public.aplicar_evento_hotmart_base(jsonb) from public, anon, authenticated;

create or replace function public.aplicar_evento_hotmart(p jsonb)
 returns jsonb language plpgsql set search_path to ''
as $function$
declare r jsonb;
begin
  r := public.aplicar_evento_hotmart_base(p);
  if r ->> 'resultado' = 'aplicado' then
    perform public.guardar_comisiones_hotmart(p);
  end if;
  return r;
end;
$function$;
revoke all on function public.aplicar_evento_hotmart(jsonb) from public, anon, authenticated;
grant execute on function public.aplicar_evento_hotmart(jsonb) to service_role;

-- 7) Acciones manuales (las llama SOLO la edge function admin-acciones, con la llave de servicio,
--    después de verificar que quien pide es administradora).
create or replace function public.admin_dar_acceso(p_admin text, p_email text, p_nombre text, p_dias integer)
 returns jsonb language plpgsql set search_path to ''
as $function$
declare
  v_email text := lower(trim(p_email));
  v_hasta timestamptz := case when p_dias is null then null else now() + make_interval(days => p_dias) end;
  v_previo public.accesos%rowtype;
begin
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 254 then
    raise exception 'correo invalido' using errcode = '22023';
  end if;
  if p_dias is not null and (p_dias < 1 or p_dias > 3660) then
    raise exception 'dias invalidos' using errcode = '22023';
  end if;
  select * into v_previo from public.accesos where email = v_email for update;
  -- Si ya paga por Hotmart y su acceso está vigente, no se pisa: Hotmart manda.
  if found and v_previo.estado in ('prueba', 'activa') then
    insert into public.acciones_admin (admin_email, accion, email, detalle)
    values (p_admin, 'dar_acceso_omitido', v_email, 'ya tenía acceso por Hotmart: ' || v_previo.estado);
    return jsonb_build_object('resultado', 'ya_tenia', 'estado', v_previo.estado);
  end if;
  insert into public.accesos as a (email, estado, nombre, acceso_hasta, ultimo_evento_en, origen)
  values (v_email, 'manual', nullif(left(trim(p_nombre), 80), ''), v_hasta, now(), 'manual')
  on conflict (email) do update set
    estado = 'manual',
    nombre = coalesce(excluded.nombre, a.nombre),
    acceso_hasta = excluded.acceso_hasta,
    ultimo_evento_en = now(),
    actualizado_en = now();
  insert into public.acciones_admin (admin_email, accion, email, detalle)
  values (p_admin, case when v_previo.email is null then 'dar_acceso' else 'cambiar_acceso' end, v_email,
          case when p_dias is null then 'sin fecha de fin' else p_dias || ' días' end);
  return jsonb_build_object('resultado', 'ok', 'hasta', v_hasta);
end;
$function$;

create or replace function public.admin_quitar_acceso(p_admin text, p_email text)
 returns jsonb language plpgsql set search_path to ''
as $function$
declare v_email text := lower(trim(p_email)); v_previo text;
begin
  select estado into v_previo from public.accesos where email = v_email for update;
  if not found then
    return jsonb_build_object('resultado', 'no_existe');
  end if;
  update public.accesos set estado = 'revocada', acceso_hasta = null, ultimo_evento_en = now(), actualizado_en = now()
  where email = v_email;
  insert into public.acciones_admin (admin_email, accion, email, detalle)
  values (p_admin, 'quitar_acceso', v_email, 'estado anterior: ' || v_previo);
  return jsonb_build_object('resultado', 'ok', 'estado_anterior', v_previo);
end;
$function$;

create or replace function public.admin_registrar(p_admin text, p_accion text, p_email text, p_detalle text)
 returns void language sql set search_path to ''
as $function$
  insert into public.acciones_admin (admin_email, accion, email, detalle) values (p_admin, p_accion, lower(p_email), p_detalle);
$function$;

revoke all on function public.admin_dar_acceso(text, text, text, integer) from public, anon, authenticated;
revoke all on function public.admin_quitar_acceso(text, text) from public, anon, authenticated;
revoke all on function public.admin_registrar(text, text, text, text) from public, anon, authenticated;
grant execute on function public.admin_dar_acceso(text, text, text, integer) to service_role;
grant execute on function public.admin_quitar_acceso(text, text) to service_role;
grant execute on function public.admin_registrar(text, text, text, text) to service_role;

-- 8) Ajustes (los guarda la dueña desde el panel; validados aquí).
create or replace function public.admin_guardar_ajustes(p jsonb)
 returns void language plpgsql security definer set search_path to ''
as $function$
declare k text; v numeric;
begin
  if not public.es_admin() then raise exception 'sin permiso' using errcode = '42501'; end if;
  for k in select jsonb_object_keys(p) loop
    if k not in ('impuestos_pct', 'costo_vercel', 'costo_supabase', 'costo_resend', 'costo_dominio', 'costo_otros') then
      raise exception 'ajuste desconocido' using errcode = '22023';
    end if;
    if jsonb_typeof(p -> k) = 'null' then
      delete from public.ajustes_negocio where clave = k;
      continue;
    end if;
    v := (p ->> k)::numeric;
    if v < 0 or (k = 'impuestos_pct' and v > 60) or v > 100000 then
      raise exception 'valor fuera de rango' using errcode = '22023';
    end if;
    insert into public.ajustes_negocio (clave, valor) values (k, v)
    on conflict (clave) do update set valor = excluded.valor, actualizado_en = now();
  end loop;
  insert into public.acciones_admin (admin_email, accion, detalle)
  values (lower((select auth.jwt()) ->> 'email'), 'guardar_ajustes', p::text);
end;
$function$;

create or replace function public.admin_guardar_gasto(p_mes date, p_canal text, p_monto numeric)
 returns void language plpgsql security definer set search_path to ''
as $function$
declare v_canal text := lower(trim(p_canal));
begin
  if not public.es_admin() then raise exception 'sin permiso' using errcode = '42501'; end if;
  if p_monto is null or p_monto = 0 then
    delete from public.gastos_canal where mes = date_trunc('month', p_mes)::date and canal = v_canal;
  else
    insert into public.gastos_canal (mes, canal, monto_usd) values (date_trunc('month', p_mes)::date, v_canal, p_monto)
    on conflict (mes, canal) do update set monto_usd = excluded.monto_usd, actualizado_en = now();
  end if;
  insert into public.acciones_admin (admin_email, accion, detalle)
  values (lower((select auth.jwt()) ->> 'email'), 'guardar_gasto', to_char(p_mes, 'YYYY-MM') || ' · ' || v_canal || ' · ' || coalesce(p_monto, 0));
end;
$function$;
revoke all on function public.admin_guardar_ajustes(jsonb) from public, anon;
revoke all on function public.admin_guardar_gasto(date, text, numeric) from public, anon;
grant execute on function public.admin_guardar_ajustes(jsonb) to authenticated;
grant execute on function public.admin_guardar_gasto(date, text, numeric) to authenticated;

-- 9) Lista de clientas (correos solo para la administradora).
create or replace function public.admin_clientas(p_buscar text default null, p_estado text default null)
 returns table(email text, nombre text, estado text, plan text, origen text, es_prueba boolean, con_acceso boolean,
               acceso_hasta timestamptz, prueba_hasta timestamptz, primer_cobro_en timestamptz, creado_en timestamptz,
               ultimo_aviso_hotmart timestamptz, tiene_cuenta boolean, ultima_visita date, pasos integer, pagado numeric, moneda text)
 language plpgsql stable security definer set search_path to ''
as $function$
begin
  if not public.es_admin() then raise exception 'sin permiso' using errcode = '42501'; end if;
  return query
  select a.email, a.nombre, a.estado, a.plan, a.origen, a.es_prueba,
         case
           when a.estado in ('prueba','activa') then true
           when a.estado = 'manual' then a.acceso_hasta is null or a.acceso_hasta > now()
           when a.estado in ('cancelada','atrasada') then coalesce(a.acceso_hasta > now(), false)
           else false
         end,
         a.acceso_hasta, a.prueba_hasta, a.primer_cobro_en, a.creado_en,
         (select max(w.recibido_en) from public.registro_webhook w where w.email = a.email),
         u.id is not null,
         (select max(k::date) from jsonb_object_keys(coalesce(r.datos -> 'dias', '{}'::jsonb)) k where k ~ '^\d{4}-\d{2}-\d{2}$'),
         (select count(*)::integer from jsonb_object_keys(coalesce(r.datos -> 'hechos', '{}'::jsonb))),
         (select sum(case when p.tipo = 'venta' then p.monto else -p.monto end) from public.pagos p where p.email = a.email),
         (select max(p.moneda) from public.pagos p where p.email = a.email)
  from public.accesos a
  left join auth.users u on lower(u.email) = a.email
  left join public.refugios r on r.user_id = u.id
  where (p_buscar is null or p_buscar = '' or a.email ilike '%' || p_buscar || '%' or a.nombre ilike '%' || p_buscar || '%')
    and (p_estado is null or p_estado = '' or a.estado = p_estado)
  order by a.creado_en desc
  limit 200;
end;
$function$;
revoke all on function public.admin_clientas(text, text) from public, anon;
grant execute on function public.admin_clientas(text, text) to authenticated;

-- 10) El panel completo de un mes. Todo agregado; "null" = sin datos (nunca se inventa un 0).
create or replace function public.panel_mes(p_mes date default null, p_tz text default 'America/New_York')
 returns jsonb language plpgsql stable security definer set search_path to ''
as $function$
declare
  v_tz    text := case when exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then p_tz else 'America/New_York' end;
  v_mes   date := date_trunc('month', coalesce(p_mes, (now() at time zone v_tz)::date))::date;
  v_desde timestamptz := (v_mes::timestamp) at time zone v_tz;
  v_hasta timestamptz := ((v_mes + interval '1 month')::timestamp) at time zone v_tz;
  v_antes timestamptz := ((v_mes - interval '1 month')::timestamp) at time zone v_tz;
  v_corte timestamptz := least(now(), ((v_mes + interval '1 month')::timestamp) at time zone v_tz);
  r jsonb;
begin
  if not public.es_admin() then raise exception 'sin permiso' using errcode = '42501'; end if;

  with
  prueba_correo as (
    select email from public.administradoras union select email from public.correos_prueba
  ),
  ev as (
    select e.nombre, e.sesion, e.origen, e.props, e.creado_en, (e.creado_en >= v_desde) as actual
    from public.eventos e
    where not e.es_qa and e.creado_en >= v_antes and e.creado_en < v_hasta
  ),
  pg as (select * from public.pagos where not es_prueba),
  pg_mes as (select * from pg where ocurrido_en >= v_desde and ocurrido_en < v_hasta),
  pg_ant as (select * from pg where ocurrido_en >= v_antes and ocurrido_en < v_desde),
  ac as (select * from public.accesos where not es_prueba),
  wh as (
    select w.* from public.registro_webhook w
    where w.resultado = 'aplicado' and w.recibido_en >= v_antes and w.recibido_en < v_hasta
      and (w.email is null or w.email not in (select email from prueba_correo))
  ),
  ajustes as (select clave, valor from public.ajustes_negocio),
  costo_fijo as (
    select case when count(*) = 0 then null else sum(valor) end as total
    from ajustes where clave like 'costo_%'
  ),
  imp as (select (select valor from ajustes where clave = 'impuestos_pct') as pct),
  pasos(clave, embudo, orden, nombre, filtro) as (
    values
      ('landing', 'cuaderno', 1, 'landing_vista', null),
      ('checkout_cuaderno', 'cuaderno', 2, 'checkout_iniciado', 'cuaderno'),
      ('bienvenida', 'app', 1, 'bienvenida_vista', null),
      ('onboarding', 'app', 2, 'onboarding_iniciado', null),
      ('onboarding_fin', 'app', 3, 'onboarding_completado', null),
      ('paywall', 'app', 4, 'paywall_visto', null),
      ('checkout_app', 'app', 5, 'checkout_iniciado', 'mi_refugio')
  ),
  conteo as (
    select p.clave, p.embudo, p.orden,
      count(distinct ev.sesion) filter (where ev.actual) as actual,
      count(distinct ev.sesion) filter (where not ev.actual) as anterior
    from pasos p
    left join ev on ev.nombre = p.nombre and (p.filtro is null or ev.props ->> 'producto' = p.filtro)
    group by 1, 2, 3
  ),
  -- Uso real de cada clienta (refugios), sin cuentas de prueba.
  uso as (
    select u.email, (r.datos ->> 'inicio')::date as inicio,
           array(select k::date from jsonb_object_keys(coalesce(r.datos -> 'dias', '{}'::jsonb)) k where k ~ '^\d{4}-\d{2}-\d{2}$') as dias,
           (select count(*) from jsonb_object_keys(coalesce(r.datos -> 'hechos', '{}'::jsonb))) as hechos
    from public.refugios r
    join auth.users u on u.id = r.user_id
    where lower(u.email) not in (select email from prueba_correo)
      and lower(u.email) not in (select email from public.accesos where es_prueba)
      and (r.datos ->> 'inicio') ~ '^\d{4}-\d{2}-\d{2}$'
  ),
  hoy as (select (now() at time zone v_tz)::date as d),
  canales_ev as (
    select coalesce(origen, 'directo') as canal,
      count(distinct sesion) filter (where nombre in ('landing_vista', 'bienvenida_vista')) as visitas,
      count(distinct sesion) filter (where nombre = 'checkout_iniciado') as checkouts
    from ev where actual group by 1
  ),
  canales_pg as (
    select coalesce(origen, 'directo') as canal,
      count(*) filter (where tipo = 'venta') as ventas,
      count(distinct email) filter (where tipo = 'venta') as clientas,
      sum(neto_productora) filter (where tipo = 'venta') as neto,
      count(*) filter (where tipo = 'venta' and neto_productora is null) as sin_neto
    from pg_mes group by 1
  ),
  gastos as (select canal, monto_usd from public.gastos_canal where mes = v_mes),
  canales as (
    select coalesce(e.canal, p.canal, g.canal) as canal,
      coalesce(e.visitas, 0) as visitas, coalesce(e.checkouts, 0) as checkouts,
      coalesce(p.ventas, 0) as ventas, coalesce(p.clientas, 0) as clientas,
      p.neto, coalesce(p.sin_neto, 0) as sin_neto, g.monto_usd as gasto
    from canales_ev e
    full join canales_pg p on p.canal = e.canal
    full join gastos g on g.canal = coalesce(e.canal, p.canal)
  ),
  serie as (
    select d::date as dia,
      (select count(distinct sesion) from ev where actual and nombre in ('landing_vista', 'bienvenida_vista') and (creado_en at time zone v_tz)::date = d::date) as visitas,
      (select count(*) from pg_mes where tipo = 'venta' and (ocurrido_en at time zone v_tz)::date = d::date) as ventas
    from generate_series(v_mes, (v_mes + interval '1 month' - interval '1 day')::date, interval '1 day') d
  ),
  meses as (
    select m::date as mes,
      (select count(*) from pg where tipo = 'venta' and (ocurrido_en at time zone v_tz) >= m and (ocurrido_en at time zone v_tz) < m + interval '1 month') as ventas,
      (select sum(neto_productora) from pg where tipo = 'venta' and (ocurrido_en at time zone v_tz) >= m and (ocurrido_en at time zone v_tz) < m + interval '1 month') as neto
    from generate_series(v_mes - interval '5 months', v_mes, interval '1 month') m
  )
  select jsonb_build_object(
    'mes', v_mes,
    'zona', v_tz,
    'generado', now(),
    'mes_en_curso', now() < v_hasta,
    'hay_meses_antes', exists (select 1 from public.eventos where creado_en < v_desde and not es_qa) or exists (select 1 from public.pagos where ocurrido_en < v_desde),

    'dinero', jsonb_build_object(
      'por_moneda', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select jsonb_build_object(
          'moneda', coalesce(moneda, '?'),
          'ventas', count(*) filter (where tipo = 'venta'),
          'bruto', coalesce(sum(monto) filter (where tipo = 'venta'), 0),
          'reembolsos', count(*) filter (where tipo <> 'venta'),
          'reembolsado', coalesce(sum(monto) filter (where tipo <> 'venta'), 0)) as x
        from pg_mes group by coalesce(moneda, '?')) t),
      'por_producto', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select jsonb_build_object('producto', coalesce(producto, 'mi_refugio'), 'ventas', count(*) filter (where tipo = 'venta'),
                                  'reembolsos', count(*) filter (where tipo <> 'venta')) as x
        from pg_mes group by coalesce(producto, 'mi_refugio')) t),
      -- Ganancia real: solo con ventas que traen comisiones de Hotmart (moneda de comisión).
      'ganancia', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select jsonb_build_object(
          'moneda', moneda_comision,
          'facturado', sum(total_comisiones) filter (where tipo = 'venta'),
          'hotmart', sum(comision_hotmart) filter (where tipo = 'venta'),
          'afiliados', sum(comision_afiliados) filter (where tipo = 'venta'),
          'neto', sum(neto_productora) filter (where tipo = 'venta')) as x
        from pg_mes where moneda_comision is not null group by moneda_comision) t),
      'reembolsado_neto', (select coalesce(jsonb_agg(x), '[]'::jsonb) from (
        select jsonb_build_object('moneda', coalesce(moneda, '?'), 'monto', sum(monto)) as x
        from pg_mes where tipo <> 'venta' group by coalesce(moneda, '?')) t),
      'ventas_sin_comision', (select count(*) from pg_mes where tipo = 'venta' and moneda_comision is null),
      'impuestos_pct', (select pct from imp),
      'costos_fijos_usd', (select total from costo_fijo),
      'gasto_canales_usd', (select sum(monto_usd) from gastos),
      'ventas_antes', (select count(*) from pg_ant where tipo = 'venta'),
      'neto_antes', (select sum(neto_productora) from pg_ant where tipo = 'venta'),
      'meses', (select jsonb_agg(jsonb_build_object('mes', mes, 'ventas', ventas, 'neto', neto) order by mes) from meses)
    ),

    'suscripciones', jsonb_build_object(
      'activas_mensual', (select count(*) from ac where estado = 'activa' and plan = 'mensual'),
      'activas_anual', (select count(*) from ac where estado = 'activa' and plan = 'anual'),
      'en_prueba', (select count(*) from ac where estado = 'prueba' and prueba_hasta > now()),
      'pago_atrasado', (select count(*) from ac where estado = 'atrasada' and acceso_hasta > now()),
      'canceladas_con_acceso', (select count(*) from ac where estado = 'cancelada' and acceso_hasta > now()),
      'manuales', (select count(*) from ac where estado = 'manual' and (acceso_hasta is null or acceso_hasta > now())),
      'pruebas_iniciadas', (select count(*) from ac where prueba_hasta is not null and creado_en >= v_desde and creado_en < v_hasta),
      'pruebas_iniciadas_antes', (select count(*) from ac where prueba_hasta is not null and creado_en >= v_antes and creado_en < v_desde),
      'pruebas_a_pago', (select count(*) from ac where prueba_hasta is not null and primer_cobro_en >= v_desde and primer_cobro_en < v_hasta),
      'pruebas_terminadas', (select count(*) from ac where prueba_hasta >= v_desde and prueba_hasta < v_corte),
      'cancelo_voluntario', (select count(*) from wh where tipo = 'SUBSCRIPTION_CANCELLATION' and recibido_en >= v_desde),
      'cancelo_voluntario_antes', (select count(*) from wh where tipo = 'SUBSCRIPTION_CANCELLATION' and recibido_en < v_desde),
      'pago_fallido', (select count(*) from wh where tipo in ('PURCHASE_DELAYED', 'PURCHASE_CANCELED', 'PURCHASE_EXPIRED') and recibido_en >= v_desde),
      'pago_fallido_antes', (select count(*) from wh where tipo in ('PURCHASE_DELAYED', 'PURCHASE_CANCELED', 'PURCHASE_EXPIRED') and recibido_en < v_desde),
      'reembolsos', (select count(*) from wh where tipo in ('PURCHASE_REFUNDED', 'PURCHASE_CHARGEBACK') and recibido_en >= v_desde)
    ),

    'usuarias', jsonb_build_object(
      'con_cuenta', (select count(*) from uso),
      'nuevas', (select count(*) from uso where inicio >= v_mes and inicio < (v_mes + interval '1 month')::date),
      'activadas', (select count(*) from uso where inicio >= v_mes and inicio < (v_mes + interval '1 month')::date and hechos > 0),
      'activas_7d', (select count(*) from uso u, hoy where exists (select 1 from unnest(u.dias) x where x > hoy.d - 7)),
      'activas_30d', (select count(*) from uso u, hoy where exists (select 1 from unnest(u.dias) x where x > hoy.d - 30)),
      'pasos_mes', (select count(*) from ev where actual and nombre = 'paso_completado'),
      'visitas_refugio_mes', (select count(*) from ev where actual and nombre = 'sesion_iniciada'),
      'retencion', (select jsonb_agg(jsonb_build_object('dia', n,
          'base', (select count(*) from uso u, hoy where u.inicio <= hoy.d - n),
          'volvieron', (select count(*) from uso u, hoy where u.inicio <= hoy.d - n and exists (select 1 from unnest(u.dias) x where x >= u.inicio + n))
        ) order by n) from unnest(array[1, 7, 30]) n)
    ),

    'embudo', (select jsonb_agg(jsonb_build_object('clave', clave, 'embudo', embudo, 'actual', actual, 'anterior', anterior) order by embudo, orden) from conteo),
    'canales', (select coalesce(jsonb_agg(jsonb_build_object('canal', canal, 'visitas', visitas, 'checkouts', checkouts, 'ventas', ventas,
                  'clientas', clientas, 'neto', neto, 'sin_neto', sin_neto, 'gasto', gasto) order by visitas desc, ventas desc), '[]'::jsonb) from canales),
    'ltv', jsonb_build_object(
      'clientas_que_pagaron', (select count(distinct email) from pg where tipo = 'venta' and coalesce(producto, 'mi_refugio') = 'mi_refugio'),
      'neto_total', (select sum(neto_productora) from pg where tipo = 'venta' and coalesce(producto, 'mi_refugio') = 'mi_refugio'),
      'moneda', (select max(moneda_comision) from pg where tipo = 'venta'),
      'ventas_sin_comision', (select count(*) from pg where tipo = 'venta' and coalesce(producto, 'mi_refugio') = 'mi_refugio' and neto_productora is null)
    ),
    'serie', (select jsonb_agg(jsonb_build_object('dia', dia, 'visitas', visitas, 'ventas', ventas) order by dia) from serie),

    'salud', jsonb_build_object(
      'ultimo_evento', (select max(creado_en) from public.eventos where not es_qa),
      'sesiones', (select count(distinct sesion) from ev where actual),
      'sesiones_sin_canal', (select count(distinct sesion) from ev where actual and origen is null),
      'ultimo_aviso_hotmart', (select max(recibido_en) from public.registro_webhook where resultado not in ('no_autorizado', 'error')),
      'hotmart_errores_7d', (select count(*) from public.registro_webhook where resultado = 'error' and recibido_en > now() - interval '7 days'),
      'hotmart_rechazados_7d', (select count(*) from public.registro_webhook where resultado = 'no_autorizado' and recibido_en > now() - interval '7 days'),
      'hotmart_errores_recientes', (select coalesce(jsonb_agg(jsonb_build_object('fecha', recibido_en, 'tipo', tipo, 'resultado', resultado, 'detalle', left(detalle, 120)) order by recibido_en desc), '[]'::jsonb)
         from (select * from public.registro_webhook where resultado in ('error', 'no_autorizado', 'invalido') order by recibido_en desc limit 5) z),
      'productos_unicos_conectados', (select count(*) from public.config_hotmart where clave like 'producto_unico:%'),
      'correos_mes', (select count(*) from public.avisos_enviados where enviado_en >= v_desde and enviado_en < v_hasta),
      'acciones_recientes', (select coalesce(jsonb_agg(jsonb_build_object('fecha', creado_en, 'accion', accion, 'email', email, 'detalle', left(detalle, 80)) order by creado_en desc), '[]'::jsonb)
         from (select * from public.acciones_admin order by creado_en desc limit 8) z)
    ),

    'ajustes', (select coalesce(jsonb_object_agg(clave, valor), '{}'::jsonb) from ajustes),
    'precios_lista_usd', jsonb_build_object('mensual', 7.99, 'anual', 39)
  ) into r;
  return r;
end;
$function$;
revoke all on function public.panel_mes(date, text) from public, anon;
grant execute on function public.panel_mes(date, text) to authenticated;

-- La versión anterior del panel ya no se usa.
drop function if exists public.panel_admin(integer, text);
