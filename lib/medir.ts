// Medición propia del embudo (36): eventos anónimos (sin nombre ni correo, sin cookies) que van
// directo a la tabla `eventos` de Supabase, que solo acepta una lista cerrada de nombres.
// La medición NUNCA interrumpe a la clienta: si falla (sin señal, bloqueador), se pierde ese evento y ya.

export type Evento =
  | 'landing_vista'
  | 'checkout_iniciado'
  | 'bienvenida_vista'
  | 'onboarding_iniciado'
  | 'onboarding_paso_completado'
  | 'onboarding_completado'
  | 'paywall_visto'
  | 'paywall_plan_elegido'
  | 'login_completado'
  | 'sesion_iniciada'
  | 'paso_completado';

type Props = Record<string, string | number | boolean>;

const CLAVE_ORIGEN = 'dlam:origen';
const CLAVE_SESION = 'dlam:sesion';
const CLAVE_QA = 'dlam:qa';

function almacen(tipo: 'local' | 'session'): Storage | null {
  try {
    return tipo === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null; // modo privado estricto: se mide sin memoria
  }
}

function sesion(): string {
  const s = almacen('session');
  let id = s?.getItem(CLAVE_SESION);
  if (!id) {
    id = crypto.randomUUID();
    s?.setItem(CLAVE_SESION, id);
  }
  return id;
}

/** Primer origen conocido (QR del cuaderno, anuncio, afiliado). No se pisa con visitas posteriores. */
export function origen(): string | null {
  const l = almacen('local');
  const url = new URL(window.location.href);
  const nuevo = url.searchParams.get('origen') ?? url.searchParams.get('utm_source') ?? url.searchParams.get('sck');
  if (url.searchParams.get('qa') === '1') l?.setItem(CLAVE_QA, '1');
  const guardado = l?.getItem(CLAVE_ORIGEN);
  if (guardado) return guardado;
  if (nuevo) {
    const limpio = nuevo.slice(0, 80);
    l?.setItem(CLAVE_ORIGEN, limpio);
    return limpio;
  }
  return null;
}

function esQa(): boolean {
  return window.location.hostname === 'localhost' || almacen('local')?.getItem(CLAVE_QA) === '1';
}

export function track(nombre: Evento, props: Props = {}): void {
  if (typeof window === 'undefined') return;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) return;
  const cuerpo = {
    nombre,
    sesion: sesion(),
    origen: origen(),
    ruta: window.location.pathname.slice(0, 120),
    props,
    es_qa: esQa(),
  };
  fetch(`${url}/rest/v1/eventos`, {
    method: 'POST',
    keepalive: true, // sobrevive a la salida hacia el checkout de Hotmart
    headers: { apikey: clave, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(cuerpo),
  }).catch(() => {
    // Sin señal o bloqueado: este evento se pierde a propósito; la experiencia sigue igual.
  });
}

/** Una vez por día por dispositivo: base de la retención D1/D7/D30 (36). */
export function trackUnaVezAlDia(nombre: Evento, props: Props = {}): void {
  const l = almacen('local');
  const hoy = new Date().toLocaleDateString('en-CA');
  const clave = `dlam:dia:${nombre}`;
  if (l?.getItem(clave) === hoy) return;
  l?.setItem(clave, hoy);
  track(nombre, props);
}
