-- PANEL DE LA DUEÑA (/admin) — 21-BACKOFFICE + 60-OPERACION-DE-CONVERSION
-- 1) Quién es administradora (solo por correo verificado en la sesión; nada se decide en el navegador).
-- 2) Marcar cuentas de prueba para que no inflen los números.
-- 3) Guardar el canal de origen (sck de Hotmart) y el producto en cada venta.
-- 4) Registrar ventas de los productos de pago único (cuaderno, kit) sin darles acceso a la app.
-- 5) Una sola función de lectura, panel_admin(), que devuelve agregados (nunca filas con correos).

create table if not exists public.administradoras (
  email text primary key check (email = lower(email))
);
alter table public.administradoras enable row level security;
-- Sin políticas: nadie la lee desde el navegador. Solo la usan funciones security definer.

create table if not exists public.correos_prueba (
  email text primary key check (email = lower(email))
);
alter table public.correos_prueba enable row level security;

alter table public.accesos add column if not exists es_prueba boolean not null default false;
alter table public.accesos add column if not exists origen text;
alter table public.pagos add column if not exists producto text;
alter table public.pagos add column if not exists origen text;
alter table public.pagos add column if not exists es_prueba boolean not null default false;

create index if not exists eventos_creado_idx on public.eventos (creado_en desc);
create index if not exists pagos_ocurrido_idx on public.pagos (ocurrido_en desc);
create index if not exists registro_webhook_recibido_idx on public.registro_webhook (recibido_en desc);

create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select exists (
    select 1 from public.administradoras a
    where a.email = lower((select auth.jwt()) ->> 'email')
  );
$$;
revoke all on function public.es_admin() from public, anon;
grant execute on function public.es_admin() to authenticated;

create or replace function public.es_correo_prueba(p_email text)
returns boolean
language sql
stable
security definer
set search_path to ''
as $$
  select exists (select 1 from public.administradoras where email = lower(p_email))
      or exists (select 1 from public.correos_prueba where email = lower(p_email));
$$;
revoke all on function public.es_correo_prueba(text) from public, anon, authenticated;
grant execute on function public.es_correo_prueba(text) to service_role;

-- ── Webhook: mismo comportamiento de antes + origen, producto, prueba y productos de pago único ──
create or replace function public.aplicar_evento_hotmart(p jsonb)
 returns jsonb
 language plpgsql
 set search_path to ''
as $function$
declare
  d          jsonb := coalesce(p -> 'data', '{}'::jsonb);
  v_id       text  := p ->> 'id';
  v_evento   text  := upper(p ->> 'event');
  v_email    text  := lower(trim(coalesce(
                        d -> 'buyer' ->> 'email',
                        d -> 'subscriber' ->> 'email',
                        d -> 'subscription' -> 'user' ->> 'email')));
  v_oferta   text  := d -> 'purchase' -> 'offer' ->> 'code';
  v_trans    text  := d -> 'purchase' ->> 'transaction';
  v_status   text  := upper(coalesce(d -> 'purchase' ->> 'status', ''));
  v_valor    numeric;
  v_moneda   text  := d -> 'purchase' -> 'price' ->> 'currency_value';
  v_producto text  := d -> 'product' ->> 'id';
  v_origen   text  := nullif(left(lower(regexp_replace(coalesce(d -> 'purchase' -> 'origin' ->> 'sck', ''), '[^a-zA-Z0-9_-]', '', 'g')), 40), '');
  v_prueba   boolean;
  v_unico    text;
  v_fecha    timestamptz;
  v_plan     text;
  v_prod_ok  text;
  v_actual   public.accesos%rowtype;
  v_hay      boolean;
  v_nuevo    text;
  v_hasta    timestamptz;
  v_prox     timestamptz;
begin
  if v_id is null or v_evento is null then
    perform public.registrar_webhook(v_id, v_evento, v_email, 'invalido', 'sin id o sin evento');
    return jsonb_build_object('resultado', 'invalido');
  end if;

  begin
    v_fecha := to_timestamp((p ->> 'creation_date')::bigint / 1000.0);
  exception when others then
    v_fecha := now();
  end;
  if v_fecha is null then v_fecha := now(); end if;

  begin
    v_valor := (d -> 'purchase' -> 'price' ->> 'value')::numeric;
  exception when others then
    v_valor := null;
  end;

  insert into public.eventos_procesados (evento_id, tipo) values (v_id, v_evento)
  on conflict (evento_id) do nothing;
  if not found then
    perform public.registrar_webhook(v_id, v_evento, v_email, 'duplicado', null);
    return jsonb_build_object('resultado', 'duplicado');
  end if;

  if v_email is null or v_email = '' then
    perform public.registrar_webhook(v_id, v_evento, null, 'invalido', 'sin correo');
    return jsonb_build_object('resultado', 'invalido');
  end if;

  v_prueba := public.es_correo_prueba(v_email);

  -- Productos de pago único (cuaderno, kit): solo se registra el dinero; no dan acceso a la app.
  select valor into v_unico from public.config_hotmart where clave = 'producto_unico:' || coalesce(v_producto, '');
  if v_unico is not null then
    if v_evento in ('PURCHASE_APPROVED', 'PURCHASE_COMPLETE') and coalesce(v_valor, 0) > 0 and v_trans is not null then
      insert into public.pagos (transaccion, tipo, email, oferta, monto, moneda, ocurrido_en, evento_id, producto, origen, es_prueba)
      values (v_trans, 'venta', v_email, v_oferta, v_valor, v_moneda, v_fecha, v_id, v_unico, v_origen, v_prueba)
      on conflict (transaccion, tipo) do nothing;
    elsif v_evento in ('PURCHASE_REFUNDED', 'PURCHASE_CHARGEBACK') and v_trans is not null then
      insert into public.pagos (transaccion, tipo, email, oferta, monto, moneda, ocurrido_en, evento_id, producto, origen, es_prueba)
      values (v_trans, case v_evento when 'PURCHASE_REFUNDED' then 'reembolso' else 'contracargo' end,
              v_email, v_oferta, v_valor, v_moneda, v_fecha, v_id, v_unico, v_origen, v_prueba)
      on conflict (transaccion, tipo) do nothing;
    else
      perform public.registrar_webhook(v_id, v_evento, v_email, 'ignorado', 'pago único: evento no usado');
      return jsonb_build_object('resultado', 'ignorado');
    end if;
    perform public.registrar_webhook(v_id, v_evento, v_email, 'aplicado', v_unico);
    return jsonb_build_object('resultado', 'aplicado', 'email', v_email, 'crear_cuenta', false);
  end if;

  select valor into v_plan from public.config_hotmart where clave = 'oferta:' || coalesce(v_oferta, '');
  select valor into v_prod_ok from public.config_hotmart where clave = 'producto';
  if v_plan is not null and v_producto is not null and v_prod_ok is null then
    insert into public.config_hotmart (clave, valor) values ('producto', v_producto)
    on conflict (clave) do nothing;
    v_prod_ok := v_producto;
  end if;

  select * into v_actual from public.accesos where email = v_email for update;
  v_hay := found;

  if v_plan is null then
    if not v_hay or (v_prod_ok is not null and v_producto is not null and v_producto <> v_prod_ok)
       or (v_oferta is not null) then
      perform public.registrar_webhook(v_id, v_evento, v_email, 'ignorado',
        'otro producto u oferta: ' || coalesce(v_oferta, '-') || ' · producto ' || coalesce(v_producto, '-'));
      return jsonb_build_object('resultado', 'ignorado');
    end if;
  end if;

  if v_hay and v_fecha < v_actual.ultimo_evento_en then
    perform public.registrar_webhook(v_id, v_evento, v_email, 'fuera_de_orden', null);
    return jsonb_build_object('resultado', 'fuera_de_orden');
  end if;

  if v_evento in ('PURCHASE_APPROVED', 'PURCHASE_COMPLETE') then
    if coalesce(v_valor, 0) = 0 or v_status = 'STARTED' then
      v_nuevo := 'prueba';
    else
      v_nuevo := 'activa';
    end if;
    if v_hay and v_actual.estado in ('reembolsada', 'contracargo')
       and v_actual.transaccion is not distinct from v_trans then
      perform public.registrar_webhook(v_id, v_evento, v_email, 'bloqueado', 'transacción ya reembolsada');
      return jsonb_build_object('resultado', 'bloqueado');
    end if;
    if v_nuevo = 'prueba' and v_hay and v_actual.estado = 'activa' then
      v_nuevo := 'activa';
    end if;
    insert into public.accesos as a (email, estado, plan, oferta, transaccion, prueba_hasta,
                                     primer_cobro_en, acceso_hasta, ultimo_evento_en, origen, es_prueba)
    values (v_email, v_nuevo, v_plan, v_oferta, v_trans,
            case when v_nuevo = 'prueba' then v_fecha + interval '7 days' end,
            case when v_nuevo = 'activa' then v_fecha end,
            null, v_fecha, v_origen, v_prueba)
    on conflict (email) do update set
      estado          = excluded.estado,
      plan            = coalesce(excluded.plan, a.plan),
      oferta          = coalesce(excluded.oferta, a.oferta),
      transaccion     = excluded.transaccion,
      prueba_hasta    = coalesce(excluded.prueba_hasta, a.prueba_hasta),
      primer_cobro_en = coalesce(a.primer_cobro_en, excluded.primer_cobro_en),
      acceso_hasta    = null,
      ultimo_evento_en = excluded.ultimo_evento_en,
      origen          = coalesce(a.origen, excluded.origen),
      es_prueba       = a.es_prueba or excluded.es_prueba,
      actualizado_en  = now();
    if coalesce(v_valor, 0) > 0 and v_trans is not null then
      insert into public.pagos (transaccion, tipo, email, oferta, monto, moneda, ocurrido_en, evento_id, producto, origen, es_prueba)
      values (v_trans, 'venta', v_email, v_oferta, v_valor, v_moneda, v_fecha, v_id, 'mi_refugio',
              coalesce(v_origen, v_actual.origen), v_prueba or coalesce(v_actual.es_prueba, false))
      on conflict (transaccion, tipo) do nothing;
    end if;

  elsif v_evento in ('PURCHASE_REFUNDED', 'PURCHASE_CHARGEBACK') then
    v_nuevo := case v_evento when 'PURCHASE_REFUNDED' then 'reembolsada' else 'contracargo' end;
    insert into public.accesos as a (email, estado, plan, oferta, transaccion, ultimo_evento_en, origen, es_prueba)
    values (v_email, v_nuevo, v_plan, v_oferta, v_trans, v_fecha, v_origen, v_prueba)
    on conflict (email) do update set
      estado = excluded.estado, transaccion = coalesce(excluded.transaccion, a.transaccion),
      acceso_hasta = null, ultimo_evento_en = excluded.ultimo_evento_en, actualizado_en = now();
    if v_trans is not null then
      insert into public.pagos (transaccion, tipo, email, oferta, monto, moneda, ocurrido_en, evento_id, producto, origen, es_prueba)
      values (v_trans, case v_nuevo when 'reembolsada' then 'reembolso' else 'contracargo' end,
              v_email, v_oferta, v_valor, v_moneda, v_fecha, v_id, 'mi_refugio',
              coalesce(v_origen, v_actual.origen), v_prueba or coalesce(v_actual.es_prueba, false))
      on conflict (transaccion, tipo) do nothing;
    end if;

  elsif v_evento = 'PURCHASE_DELAYED' then
    if not v_hay then
      perform public.registrar_webhook(v_id, v_evento, v_email, 'ignorado', 'atraso sin clienta');
      return jsonb_build_object('resultado', 'ignorado');
    end if;
    update public.accesos set estado = 'atrasada', acceso_hasta = v_fecha + interval '7 days',
      ultimo_evento_en = v_fecha, actualizado_en = now()
    where email = v_email and estado not in ('reembolsada', 'contracargo');

  elsif v_evento in ('PURCHASE_CANCELED', 'PURCHASE_EXPIRED') then
    if not v_hay then
      perform public.registrar_webhook(v_id, v_evento, v_email, 'ignorado', 'cobro no concretado sin clienta');
      return jsonb_build_object('resultado', 'ignorado');
    end if;
    update public.accesos set estado = 'vencida', acceso_hasta = null,
      ultimo_evento_en = v_fecha, actualizado_en = now()
    where email = v_email and estado not in ('reembolsada', 'contracargo');

  elsif v_evento = 'SUBSCRIPTION_CANCELLATION' then
    begin
      v_prox := to_timestamp((d ->> 'date_next_charge')::bigint / 1000.0);
    exception when others then
      v_prox := null;
    end;
    v_hasta := case
                 when v_actual.estado = 'prueba' then coalesce(v_actual.prueba_hasta, v_fecha)
                 else coalesce(v_prox, v_fecha + interval '31 days')
               end;
    update public.accesos set estado = 'cancelada', acceso_hasta = v_hasta,
      ultimo_evento_en = v_fecha, actualizado_en = now()
    where email = v_email and estado not in ('reembolsada', 'contracargo');

  elsif v_evento = 'SWITCH_PLAN' then
    select valor into v_plan from public.config_hotmart
    where clave = 'oferta:' || coalesce(
      (select e.v -> 'offer' ->> 'key' from jsonb_array_elements(coalesce(d -> 'plans', '[]'::jsonb)) as e(v)
       where (e.v ->> 'current')::boolean limit 1), '');
    if v_plan is not null then
      update public.accesos set plan = v_plan, ultimo_evento_en = v_fecha, actualizado_en = now()
      where email = v_email;
    end if;

  else
    perform public.registrar_webhook(v_id, v_evento, v_email, 'ignorado', 'evento no usado');
    return jsonb_build_object('resultado', 'ignorado');
  end if;

  perform public.registrar_webhook(v_id, v_evento, v_email, 'aplicado', v_nuevo);
  return jsonb_build_object(
    'resultado', 'aplicado',
    'email', v_email,
    'crear_cuenta', v_evento in ('PURCHASE_APPROVED', 'PURCHASE_COMPLETE')
  );
end;
$function$;

-- ── Lectura del panel: solo agregados, solo para administradoras ──
create or replace function public.panel_admin(p_dias integer default 7, p_tz text default 'America/New_York')
returns jsonb
language plpgsql
stable
security definer
set search_path to ''
as $$
declare
  v_dias  integer := least(greatest(coalesce(p_dias, 7), 1), 90);
  v_tz    text := case when exists (select 1 from pg_catalog.pg_timezone_names where name = p_tz) then p_tz else 'America/New_York' end;
  v_hasta timestamptz := now();
  v_desde timestamptz := now() - make_interval(days => v_dias);
  v_antes timestamptz := now() - make_interval(days => 2 * v_dias);
  r jsonb;
begin
  if not public.es_admin() then
    raise exception 'sin permiso' using errcode = '42501';
  end if;

  with ev as (
    select e.nombre, e.sesion, e.origen, e.props, e.creado_en,
           (e.creado_en >= v_desde) as actual
    from public.eventos e
    where not e.es_qa and e.creado_en >= v_antes
  ),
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
  ac as (select * from public.accesos where not es_prueba),
  pg as (select * from public.pagos where not es_prueba),
  canales as (
    select coalesce(origen, 'directo') as canal,
      count(distinct sesion) filter (where nombre in ('landing_vista', 'bienvenida_vista')) as visitas,
      count(distinct sesion) filter (where nombre = 'checkout_iniciado') as checkouts
    from ev where actual group by 1
  ),
  ventas_canal as (
    select coalesce(origen, 'sin etiqueta') as canal, count(*) as ventas
    from pg where tipo = 'venta' and ocurrido_en >= v_desde group by 1
  ),
  dias as (
    select gs::date as dia from generate_series((v_desde at time zone v_tz)::date, (v_hasta at time zone v_tz)::date, interval '1 day') gs
  ),
  serie as (
    select d.dia,
      (select count(distinct sesion) from ev where actual and nombre in ('landing_vista', 'bienvenida_vista') and (creado_en at time zone v_tz)::date = d.dia) as visitas,
      (select count(distinct sesion) from ev where actual and nombre = 'checkout_iniciado' and (creado_en at time zone v_tz)::date = d.dia) as checkouts,
      (select count(*) from pg where tipo = 'venta' and (ocurrido_en at time zone v_tz)::date = d.dia) as ventas
    from dias d
  )
  select jsonb_build_object(
    'generado', v_hasta,
    'dias', v_dias,
    'zona', v_tz,
    'embudo', (select jsonb_agg(jsonb_build_object('clave', clave, 'embudo', embudo, 'actual', actual, 'anterior', anterior) order by embudo, orden) from conteo),
    'pruebas', jsonb_build_object(
      'iniciadas', (select count(*) from ac where creado_en >= v_desde and (prueba_hasta is not null or estado = 'prueba')),
      'iniciadas_antes', (select count(*) from ac where creado_en >= v_antes and creado_en < v_desde and (prueba_hasta is not null or estado = 'prueba')),
      'en_curso', (select count(*) from ac where estado = 'prueba' and prueba_hasta > v_hasta),
      'canceladas_antes_de_cobro', (select count(*) from ac where estado = 'cancelada' and primer_cobro_en is null and actualizado_en >= v_desde),
      'pasaron_a_pago', (select count(*) from ac where prueba_hasta is not null and primer_cobro_en is not null and primer_cobro_en >= v_desde)
    ),
    'suscripciones', jsonb_build_object(
      'activas_mensual', (select count(*) from ac where estado = 'activa' and plan = 'mensual'),
      'activas_anual', (select count(*) from ac where estado = 'activa' and plan = 'anual'),
      'en_prueba', (select count(*) from ac where estado = 'prueba' and prueba_hasta > v_hasta),
      'pago_atrasado', (select count(*) from ac where estado = 'atrasada' and acceso_hasta > v_hasta),
      'canceladas_con_acceso', (select count(*) from ac where estado = 'cancelada' and acceso_hasta > v_hasta)
    ),
    'ventas', (select coalesce(jsonb_agg(x order by x ->> 'producto', x ->> 'moneda'), '[]'::jsonb) from (
      select jsonb_build_object('producto', coalesce(producto, 'mi_refugio'), 'moneda', coalesce(moneda, '?'),
        'ventas', count(*) filter (where tipo = 'venta'),
        'bruto', coalesce(sum(monto) filter (where tipo = 'venta'), 0),
        'reembolsos', count(*) filter (where tipo in ('reembolso', 'contracargo')),
        'reembolsado', coalesce(sum(monto) filter (where tipo in ('reembolso', 'contracargo')), 0)) as x
      from pg where ocurrido_en >= v_desde group by coalesce(producto, 'mi_refugio'), coalesce(moneda, '?')) t),
    'ventas_antes', (select count(*) from pg where tipo = 'venta' and ocurrido_en >= v_antes and ocurrido_en < v_desde),
    'canales', (select coalesce(jsonb_agg(jsonb_build_object('canal', c.canal, 'visitas', coalesce(c.visitas, 0), 'checkouts', coalesce(c.checkouts, 0), 'ventas', coalesce(v.ventas, 0))
                 order by coalesce(c.visitas, 0) desc), '[]'::jsonb)
                from canales c full join ventas_canal v on v.canal = c.canal),
    'uso', jsonb_build_object(
      'dias_con_visita_al_refugio', (select count(*) from ev where actual and nombre = 'sesion_iniciada'),
      'pasos_completados', (select count(*) from ev where actual and nombre = 'paso_completado')
    ),
    'serie', (select jsonb_agg(jsonb_build_object('dia', dia, 'visitas', visitas, 'checkouts', checkouts, 'ventas', ventas) order by dia) from serie),
    'salud', jsonb_build_object(
      'ultimo_evento', (select max(creado_en) from public.eventos where not es_qa),
      'eventos_qa_excluidos', (select count(*) from public.eventos where es_qa and creado_en >= v_desde),
      'sesiones', (select count(distinct sesion) from ev where actual),
      'sesiones_sin_canal', (select count(distinct sesion) from ev where actual and origen is null),
      'ultimo_aviso_hotmart', (select max(recibido_en) from public.registro_webhook where resultado not in ('no_autorizado', 'error')),
      'avisos_hotmart_rechazados', (select count(*) from public.registro_webhook where resultado = 'no_autorizado' and recibido_en >= v_desde),
      'avisos_hotmart_con_error', (select count(*) from public.registro_webhook where resultado in ('error', 'invalido') and recibido_en >= v_desde),
      'cuaderno_conectado', exists (select 1 from public.config_hotmart where clave like 'producto_unico:%'),
      'correos_enviados', (select count(*) from public.avisos_enviados where enviado_en >= v_desde)
    )
  ) into r;
  return r;
end;
$$;
revoke all on function public.panel_admin(integer, text) from public, anon;
grant execute on function public.panel_admin(integer, text) to authenticated;

-- Datos iniciales: la dueña es administradora; sus cuentas y compras de prueba no cuentan como clientas.
insert into public.administradoras (email) values ('delucharamerecer@gmail.com') on conflict do nothing;
insert into public.correos_prueba (email)
  select email from public.accesos where transaccion is distinct from null and email <> 'delucharamerecer@gmail.com' and creado_en < '2026-12-13'
  on conflict do nothing;
update public.accesos set es_prueba = true where creado_en < '2026-12-13';
