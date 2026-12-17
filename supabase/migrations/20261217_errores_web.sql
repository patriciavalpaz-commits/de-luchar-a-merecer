-- Registro propio de errores de la web (sin servicios externos).
-- La web (navegador o servidor) llama a registrar_error_web(); nadie puede leer ni escribir la tabla
-- directamente. Un mismo error se agrupa por día (columna "veces") y hay tope diario anti-abuso.

create table if not exists public.errores_web (
  id bigint generated always as identity primary key,
  dia date not null default (now() at time zone 'utc')::date,
  firma text not null,
  donde text not null check (donde in ('navegador', 'pagina', 'servidor')),
  mensaje text not null,
  ruta text,
  navegador text,
  es_qa boolean not null default false,
  veces integer not null default 1,
  primera_vez timestamptz not null default now(),
  ultima_vez timestamptz not null default now(),
  unique (dia, firma)
);

create index if not exists errores_web_ultima_idx on public.errores_web (ultima_vez desc);

alter table public.errores_web enable row level security;
-- Sin políticas: ni clientas ni visitantes tocan la tabla. Solo las funciones de abajo.
revoke all on public.errores_web from anon, authenticated;

create or replace function public.registrar_error_web(
  p_donde text, p_mensaje text, p_ruta text default null, p_navegador text default null, p_es_qa boolean default false
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_msg text := left(coalesce(nullif(trim(p_mensaje), ''), 'sin mensaje'), 300);
  v_ruta text := left(nullif(trim(p_ruta), ''), 120);
  v_donde text := case when p_donde in ('navegador', 'pagina', 'servidor') then p_donde else 'navegador' end;
  v_firma text := md5(v_donde || '|' || v_msg || '|' || coalesce(v_ruta, ''));
  v_hoy date := (now() at time zone 'utc')::date;
begin
  -- Tope anti-abuso: como mucho 300 errores distintos por día.
  if (select count(*) from public.errores_web where dia = v_hoy) >= 300
     and not exists (select 1 from public.errores_web where dia = v_hoy and firma = v_firma) then
    return;
  end if;

  insert into public.errores_web (dia, firma, donde, mensaje, ruta, navegador, es_qa)
  values (v_hoy, v_firma, v_donde, v_msg, v_ruta, left(p_navegador, 60), coalesce(p_es_qa, false))
  on conflict (dia, firma) do update
    set veces = least(public.errores_web.veces + 1, 100000),
        ultima_vez = now();
end;
$$;

revoke all on function public.registrar_error_web(text, text, text, text, boolean) from public;
grant execute on function public.registrar_error_web(text, text, text, text, boolean) to anon, authenticated;

-- Resumen para el panel (solo administradoras).
create or replace function public.admin_errores_web(p_desde timestamptz, p_hasta timestamptz)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'sin permiso' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'total', (select coalesce(sum(veces), 0) from public.errores_web where not es_qa and ultima_vez >= p_desde and primera_vez < p_hasta),
    'distintos', (select count(*) from public.errores_web where not es_qa and ultima_vez >= p_desde and primera_vez < p_hasta),
    'ultimos_7d', (select coalesce(sum(veces), 0) from public.errores_web where not es_qa and ultima_vez > now() - interval '7 days'),
    'recientes', (select coalesce(jsonb_agg(jsonb_build_object(
        'fecha', ultima_vez, 'donde', donde, 'mensaje', left(mensaje, 120), 'ruta', ruta, 'veces', veces) order by ultima_vez desc), '[]'::jsonb)
      from (select * from public.errores_web where not es_qa and ultima_vez >= p_desde and primera_vez < p_hasta
            order by ultima_vez desc limit 5) z)
  );
end;
$$;

revoke all on function public.admin_errores_web(timestamptz, timestamptz) from public;
grant execute on function public.admin_errores_web(timestamptz, timestamptz) to authenticated;
