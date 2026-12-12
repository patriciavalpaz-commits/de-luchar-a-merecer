-- Correos del ciclo de vida de la suscripción (58): bienvenida, aviso antes del primer cobro,
-- aviso antes de renovar el plan anual y pago fallido. Cada aviso se manda UNA sola vez.
-- Los envía la función avisos-correo (necesita el secreto RESEND_API_KEY), disparada por pg_cron.
create extension if not exists pg_cron;
create extension if not exists pg_net;

create table public.avisos_enviados (
  email      text not null,
  tipo       text not null check (tipo in ('bienvenida','aviso_cobro','renovacion_anual','pago_fallido')),
  referencia text not null,           -- la fecha que motiva el aviso: evita repetirlo
  enviado_en timestamptz not null default now(),
  primary key (email, tipo, referencia)
);
alter table public.avisos_enviados enable row level security;
revoke all on public.avisos_enviados from anon, authenticated;

create function public.avisos_pendientes()
returns table (email text, tipo text, referencia text, plan text, estado text, fecha timestamptz)
language sql stable security invoker set search_path = ''
as $$
  with base as (
    select a.email, 'bienvenida'::text as tipo, to_char(a.creado_en, 'YYYY-MM-DD') as referencia,
           a.plan, a.estado, a.prueba_hasta as fecha
    from public.accesos a
    where a.estado in ('prueba','activa') and a.creado_en > now() - interval '2 hours'
    union all
    select a.email, 'aviso_cobro', to_char(a.prueba_hasta, 'YYYY-MM-DD'), a.plan, a.estado, a.prueba_hasta
    from public.accesos a
    where a.estado = 'prueba' and a.prueba_hasta between now() and now() + interval '30 hours'
    union all
    select a.email, 'renovacion_anual', to_char(r.renueva, 'YYYY-MM-DD'), a.plan, a.estado, r.renueva
    from public.accesos a
    cross join lateral (
      select a.primer_cobro_en
             + make_interval(years => (extract(year from age(now(), a.primer_cobro_en))::int + 1)) as renueva
    ) r
    where a.estado = 'activa' and a.plan = 'anual' and a.primer_cobro_en is not null
      and r.renueva between now() and now() + interval '7 days'
    union all
    select a.email, 'pago_fallido', to_char(a.acceso_hasta, 'YYYY-MM-DD'), a.plan, a.estado, a.acceso_hasta
    from public.accesos a
    where a.estado = 'atrasada' and a.acceso_hasta > now()
  )
  select b.* from base b
  where not exists (
    select 1 from public.avisos_enviados e
    where e.email = b.email and e.tipo = b.tipo and e.referencia = b.referencia
  );
$$;
revoke execute on function public.avisos_pendientes() from public, anon, authenticated;

select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'avisos_correo_secreto',
                           'Llave del disparador de avisos por correo');

create function public.secreto_avisos()
returns text language sql stable security definer set search_path = ''
as $$ select decrypted_secret from vault.decrypted_secrets where name = 'avisos_correo_secreto' $$;
revoke execute on function public.secreto_avisos() from public, anon, authenticated;
grant execute on function public.secreto_avisos() to service_role;

-- Reloj: cada 15 minutos (la bienvenida llega rápido; los avisos de cobro, con un día de margen).
select cron.schedule(
  'avisos-correo',
  '*/15 * * * *',
  $$ select net.http_post(
       url := 'https://dhgwwppfhhpdutsebwuz.supabase.co/functions/v1/avisos-correo',
       headers := jsonb_build_object('Content-Type', 'application/json', 'x-avisos', public.secreto_avisos()),
       body := '{}'::jsonb,
       timeout_milliseconds := 30000
     ) $$
);
