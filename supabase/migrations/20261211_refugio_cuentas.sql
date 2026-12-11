-- Mi Refugio: cuentas, acceso por suscripción de Hotmart y avance de cada clienta.
-- Nada de esto se lee desde el navegador sin sesión: RLS activo en TODAS las tablas.

-- ─────────────────────────────────────────────────────────────────────────────
-- 1. ACCESOS — una fila por correo de compradora. Solo la escribe el webhook.
-- ─────────────────────────────────────────────────────────────────────────────
create table public.accesos (
  email            text primary key check (email = lower(email)),
  estado           text not null check (estado in
                     ('prueba','activa','atrasada','cancelada','vencida','reembolsada','contracargo')),
  plan             text check (plan in ('mensual','anual')),
  oferta           text,
  transaccion      text,
  acceso_hasta     timestamptz,          -- fin del acceso si está cancelada o atrasada
  prueba_hasta     timestamptz,
  primer_cobro_en  timestamptz,          -- para medir prueba → pago
  ultimo_evento_en timestamptz not null, -- un evento más viejo nunca pisa a uno más nuevo
  creado_en        timestamptz not null default now(),
  actualizado_en   timestamptz not null default now()
);
alter table public.accesos enable row level security;
create policy "cada clienta ve solo su acceso" on public.accesos
  for select to authenticated
  using (email = lower((select auth.jwt()) ->> 'email'));
revoke insert, update, delete on public.accesos from anon, authenticated;

-- ¿Esta clienta puede entrar hoy? Se calcula en la base, con su propia sesión (RLS).
create function public.mi_acceso()
returns table (estado text, plan text, con_acceso boolean, acceso_hasta timestamptz, prueba_hasta timestamptz)
language sql stable security invoker set search_path = ''
as $$
  select a.estado, a.plan,
         case
           when a.estado in ('prueba','activa') then true
           when a.estado in ('cancelada','atrasada') then coalesce(a.acceso_hasta > now(), false)
           else false
         end,
         a.acceso_hasta, a.prueba_hasta
  from public.accesos a
  where a.email = lower((select auth.jwt()) ->> 'email');
$$;
revoke execute on function public.mi_acceso() from public, anon;
grant execute on function public.mi_acceso() to authenticated;

-- ─────────────────────────────────────────────────────────────────────────────
-- 2. REFUGIOS — el avance de cada clienta (flores, pasos, ánimos) y su bienvenida.
-- ─────────────────────────────────────────────────────────────────────────────
create table public.refugios (
  user_id        uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  datos          jsonb not null default '{}'::jsonb check (octet_length(datos::text) < 200000),
  bienvenida     jsonb check (bienvenida is null or octet_length(bienvenida::text) < 20000),
  actualizado_en timestamptz not null default now()
);
alter table public.refugios enable row level security;
create policy "leer mi refugio" on public.refugios
  for select to authenticated using (user_id = (select auth.uid()));
create policy "crear mi refugio" on public.refugios
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "guardar mi refugio" on public.refugios
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "borrar mi refugio" on public.refugios
  for delete to authenticated using (user_id = (select auth.uid()));
revoke all on public.refugios from anon;

-- ─────────────────────────────────────────────────────────────────────────────
-- 3. WEBHOOK DE HOTMART — dedupe, registro de cada intento, libro de pagos, config.
--    Sin políticas: solo el servidor (service role) los toca.
-- ─────────────────────────────────────────────────────────────────────────────
create table public.eventos_procesados (
  evento_id    text primary key,
  tipo         text not null,
  procesado_en timestamptz not null default now()
);
create table public.registro_webhook (
  id          bigserial primary key,
  evento_id   text,
  tipo        text,
  email       text,
  resultado   text not null check (resultado in
                ('aplicado','duplicado','ignorado','fuera_de_orden','bloqueado','no_autorizado','invalido','error')),
  detalle     text,
  recibido_en timestamptz not null default now()
);
create index registro_webhook_recibido_idx on public.registro_webhook (recibido_en desc);
create table public.pagos (
  transaccion text not null,
  tipo        text not null check (tipo in ('venta','reembolso','contracargo')),
  email       text not null,
  oferta      text,
  monto       numeric(12,2),
  moneda      text,
  ocurrido_en timestamptz not null,
  evento_id   text not null,
  primary key (transaccion, tipo)
);
create table public.config_hotmart (
  clave text primary key,
  valor text not null
);
-- Las dos ofertas del producto de suscripción (enlaces de pago verificados 2026-12-11).
insert into public.config_hotmart (clave, valor) values
  ('oferta:n77bwy6k', 'mensual'),
  ('oferta:9vmdc833', 'anual');

alter table public.eventos_procesados enable row level security;
alter table public.registro_webhook  enable row level security;
alter table public.pagos             enable row level security;
alter table public.config_hotmart    enable row level security;
revoke all on public.eventos_procesados, public.registro_webhook, public.pagos, public.config_hotmart
  from anon, authenticated;

-- Registro de un intento (también lo usa la función del webhook para los no autorizados).
create function public.registrar_webhook(p_evento_id text, p_tipo text, p_email text, p_resultado text, p_detalle text)
returns void language sql security invoker set search_path = ''
as $$
  insert into public.registro_webhook (evento_id, tipo, email, resultado, detalle)
  values (p_evento_id, p_tipo, p_email, p_resultado, left(p_detalle, 500));
$$;

-- ─────────────────────────────────────────────────────────────────────────────
-- 4. APLICAR UN EVENTO — todo en UNA transacción: dedupe + libro + estado.
--    Devuelve: aplicado | duplicado | ignorado | fuera_de_orden | bloqueado | invalido
-- ─────────────────────────────────────────────────────────────────────────────
create function public.aplicar_evento_hotmart(p jsonb)
returns jsonb
language plpgsql security invoker set search_path = ''
as $$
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

  -- Fecha del evento (Hotmart manda milisegundos).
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

  -- Dedupe técnico: Hotmart reenvía. El segundo intento con el mismo id no hace nada.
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

  -- ¿Es de NUESTRO producto de suscripción? Por la oferta (allowlist) o por el producto aprendido.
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
    -- Eventos sin oferta (cancelación, cambio de plan): solo si son de nuestro producto
    -- y la clienta ya existe. Todo lo demás (p. ej. el cuaderno) se ignora.
    if not v_hay or (v_prod_ok is not null and v_producto is not null and v_producto <> v_prod_ok)
       or (v_oferta is not null) then
      perform public.registrar_webhook(v_id, v_evento, v_email, 'ignorado', 'otro producto u oferta: ' || coalesce(v_oferta, '-'));
      return jsonb_build_object('resultado', 'ignorado');
    end if;
  end if;

  -- Un evento más viejo que el último aplicado no pisa el estado actual.
  if v_hay and v_fecha < v_actual.ultimo_evento_en then
    perform public.registrar_webhook(v_id, v_evento, v_email, 'fuera_de_orden', null);
    return jsonb_build_object('resultado', 'fuera_de_orden');
  end if;

  if v_evento in ('PURCHASE_APPROVED', 'PURCHASE_COMPLETE') then
    -- ⚠️ Verificar con la compra de prueba qué marca el inicio de la prueba gratis.
    if coalesce(v_valor, 0) = 0 or v_status = 'STARTED' then
      v_nuevo := 'prueba';
    else
      v_nuevo := 'activa';
    end if;
    -- Un reembolso o contracargo de ESA misma transacción no se resucita con un evento reenviado.
    if v_hay and v_actual.estado in ('reembolsada', 'contracargo')
       and v_actual.transaccion is not distinct from v_trans then
      perform public.registrar_webhook(v_id, v_evento, v_email, 'bloqueado', 'transacción ya reembolsada');
      return jsonb_build_object('resultado', 'bloqueado');
    end if;
    -- Un evento de prueba no degrada a quien ya pagó.
    if v_nuevo = 'prueba' and v_hay and v_actual.estado = 'activa' then
      v_nuevo := 'activa';
    end if;
    insert into public.accesos as a (email, estado, plan, oferta, transaccion, prueba_hasta,
                                     primer_cobro_en, acceso_hasta, ultimo_evento_en)
    values (v_email, v_nuevo, v_plan, v_oferta, v_trans,
            case when v_nuevo = 'prueba' then v_fecha + interval '7 days' end,
            case when v_nuevo = 'activa' then v_fecha end,
            null, v_fecha)
    on conflict (email) do update set
      estado          = excluded.estado,
      plan            = coalesce(excluded.plan, a.plan),
      oferta          = coalesce(excluded.oferta, a.oferta),
      transaccion     = excluded.transaccion,
      prueba_hasta    = coalesce(excluded.prueba_hasta, a.prueba_hasta),
      primer_cobro_en = coalesce(a.primer_cobro_en, excluded.primer_cobro_en),
      acceso_hasta    = null,
      ultimo_evento_en = excluded.ultimo_evento_en,
      actualizado_en  = now();
    if coalesce(v_valor, 0) > 0 and v_trans is not null then
      insert into public.pagos (transaccion, tipo, email, oferta, monto, moneda, ocurrido_en, evento_id)
      values (v_trans, 'venta', v_email, v_oferta, v_valor, v_moneda, v_fecha, v_id)
      on conflict (transaccion, tipo) do nothing;
    end if;

  elsif v_evento in ('PURCHASE_REFUNDED', 'PURCHASE_CHARGEBACK') then
    v_nuevo := case v_evento when 'PURCHASE_REFUNDED' then 'reembolsada' else 'contracargo' end;
    insert into public.accesos as a (email, estado, plan, oferta, transaccion, ultimo_evento_en)
    values (v_email, v_nuevo, v_plan, v_oferta, v_trans, v_fecha)
    on conflict (email) do update set
      estado = excluded.estado, transaccion = coalesce(excluded.transaccion, a.transaccion),
      acceso_hasta = null, ultimo_evento_en = excluded.ultimo_evento_en, actualizado_en = now();
    if v_trans is not null then
      insert into public.pagos (transaccion, tipo, email, oferta, monto, moneda, ocurrido_en, evento_id)
      values (v_trans, case v_nuevo when 'reembolsada' then 'reembolso' else 'contracargo' end,
              v_email, v_oferta, v_valor, v_moneda, v_fecha, v_id)
      on conflict (transaccion, tipo) do nothing;
    end if;

  elsif v_evento = 'PURCHASE_DELAYED' then
    if not v_hay then
      perform public.registrar_webhook(v_id, v_evento, v_email, 'ignorado', 'atraso sin clienta');
      return jsonb_build_object('resultado', 'ignorado');
    end if;
    -- Pago atrasado: no se corta de golpe, 7 días de gracia.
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
    -- Cancelar no corta lo ya pagado: sigue entrando hasta su próximo cobro.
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
    -- Cambio mensual ↔ anual: el estado sigue igual; se actualiza el plan si llega la oferta nueva.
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
$$;

revoke execute on function public.aplicar_evento_hotmart(jsonb) from public, anon, authenticated;
revoke execute on function public.registrar_webhook(text, text, text, text, text) from public, anon, authenticated;
