-- Medición propia y anónima del embudo (36): sin nombre ni correo, sin cookies.
-- El navegador solo puede INSERTAR eventos de una lista cerrada; nadie puede leerlos sin service role.
create table public.eventos (
  id         bigserial primary key,
  nombre     text not null check (nombre in (
               'landing_vista','checkout_iniciado','bienvenida_vista','onboarding_iniciado',
               'onboarding_paso_completado','onboarding_completado','paywall_visto','paywall_plan_elegido',
               'login_completado','sesion_iniciada','paso_completado')),
  sesion     text not null check (char_length(sesion) between 8 and 40),
  origen     text check (char_length(origen) <= 80),
  ruta       text check (char_length(ruta) <= 120),
  props      jsonb not null default '{}'::jsonb check (octet_length(props::text) < 1000),
  es_qa      boolean not null default false,
  creado_en  timestamptz not null default now()
);
create index eventos_nombre_fecha_idx on public.eventos (nombre, creado_en desc);
alter table public.eventos enable row level security;
create policy "registrar un evento" on public.eventos
  for insert to anon, authenticated
  with check (creado_en > now() - interval '1 minute' and creado_en < now() + interval '1 minute');
revoke all on public.eventos from anon, authenticated;
grant insert (nombre, sesion, origen, ruta, props, es_qa) on public.eventos to anon, authenticated;
grant usage on sequence public.eventos_id_seq to anon, authenticated;
