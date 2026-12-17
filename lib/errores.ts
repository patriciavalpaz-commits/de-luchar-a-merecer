// Registro propio de errores de la web: cada fallo se manda a Supabase (función registrar_error_web)
// para que la dueña lo vea en Salud del panel. Nunca interrumpe a la clienta: si el envío falla, se pierde.
// Se limpian correos y números largos del mensaje para no guardar datos personales.

export type DondeError = 'navegador' | 'pagina' | 'servidor';

const MAX_POR_PAGINA = 10;
let enviados = 0;
const vistos = new Set<string>();

export function limpiarMensaje(texto: string): string {
  return texto
    .replace(/[^\s@]+@[^\s@]+\.[^\s@]+/g, '[correo]')
    .replace(/\d{6,}/g, '[número]')
    .replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g, '[token]')
    .slice(0, 300);
}

function navegadorCorto(ua: string): string {
  const movil = /Mobile|Android|iPhone/i.test(ua) ? 'móvil' : 'computadora';
  const nombre = /Edg\//.test(ua) ? 'Edge' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'otro';
  return `${nombre} · ${movil}`;
}

/** Envío directo a la función de Supabase. Sirve en el navegador y en el servidor. */
export function enviarError(donde: DondeError, mensaje: string, ruta?: string | null, navegador?: string | null, esQa = false): Promise<void> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) return Promise.resolve();
  return fetch(`${url}/rest/v1/rpc/registrar_error_web`, {
    method: 'POST',
    keepalive: true,
    headers: { apikey: clave, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      p_donde: donde,
      p_mensaje: limpiarMensaje(mensaje),
      p_ruta: ruta ? ruta.split('?')[0].slice(0, 120) : null,
      p_navegador: navegador ?? null,
      p_es_qa: esQa,
    }),
  })
    .then(() => undefined)
    .catch(() => undefined); // sin señal o bloqueado: este error se pierde a propósito
}

/** Desde el navegador: agrupa repetidos y pone un tope por página para no inundar la base. */
export function reportarError(donde: DondeError, error: unknown): void {
  if (typeof window === 'undefined') return;
  const mensaje = error instanceof Error ? `${error.name}: ${error.message}` : String(error ?? 'sin mensaje');
  const clave = `${donde}|${mensaje}`;
  if (vistos.has(clave) || enviados >= MAX_POR_PAGINA) return;
  vistos.add(clave);
  enviados += 1;
  let esQa = window.location.hostname === 'localhost';
  try {
    esQa = esQa || window.localStorage.getItem('dlam:qa') === '1';
  } catch {
    // modo privado estricto: se registra como error real
  }
  void enviarError(donde, mensaje, window.location.pathname, navegadorCorto(navigator.userAgent), esQa);
}
