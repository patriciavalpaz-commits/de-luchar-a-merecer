// Webhook de Hotmart para la suscripción "Mi Refugio".
// Orden: hottok (tiempo constante) → parsear → aplicar en la base (una transacción con dedupe,
// libro de pagos y máquina de estados) → si hay acceso, asegurar la cuenta sin contraseña.
// Responde 200 a todo lo procesado (también lo ignorado), 401 si el hottok no coincide y 500 si
// algo falla, para que Hotmart reintente.
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function huella(texto: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)));
}

// Compara los hashes (misma longitud siempre) sin cortar en el primer byte distinto.
async function hottokValido(recibido: string | null, esperado: string): Promise<boolean> {
  if (!recibido) return false;
  const [a, b] = await Promise.all([huella(recibido), huella(esperado)]);
  let diferencia = 0;
  for (let i = 0; i < a.length; i++) diferencia |= a[i] ^ b[i];
  return diferencia === 0;
}

const EVENTOS_DE_ACCESO = new Set(['PURCHASE_APPROVED', 'PURCHASE_COMPLETE']);

// Mismo orden que la base: comprador → suscriptora → usuaria de la suscripción.
function correoDelEvento(cuerpo: Record<string, unknown>): string | undefined {
  const d = (cuerpo.data ?? {}) as {
    buyer?: { email?: string };
    subscriber?: { email?: string };
    subscription?: { user?: { email?: string } };
  };
  const correo = d.buyer?.email ?? d.subscriber?.email ?? d.subscription?.user?.email;
  return correo?.trim().toLowerCase() || undefined;
}

function responder(estado: number, cuerpo: Record<string, unknown>): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json' } });
}

async function registrar(evento: string | null, tipo: string | null, resultado: string, detalle: string) {
  await admin.rpc('registrar_webhook', {
    p_evento_id: evento, p_tipo: tipo, p_email: null, p_resultado: resultado, p_detalle: detalle,
  });
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return responder(405, { error: 'metodo' });

  const esperado = Deno.env.get('HOTMART_HOTTOK');
  if (!esperado) {
    // Sin el hottok configurado no se procesa nada (Hotmart reintentará cuando esté).
    await registrar(null, null, 'error', 'falta HOTMART_HOTTOK en los secretos');
    return responder(503, { error: 'no configurado' });
  }

  const crudo = await req.text();
  let cuerpo: Record<string, unknown>;
  try {
    cuerpo = JSON.parse(crudo);
  } catch {
    cuerpo = {};
  }

  const recibido = req.headers.get('x-hotmart-hottok') ?? (typeof cuerpo.hottok === 'string' ? cuerpo.hottok : null);
  if (!(await hottokValido(recibido, esperado))) {
    await registrar(null, null, 'no_autorizado', req.headers.get('user-agent') ?? '');
    return responder(401, { error: 'no autorizado' });
  }

  if (!cuerpo.id || !cuerpo.event) {
    await registrar(null, null, 'invalido', 'cuerpo sin id o evento');
    return responder(200, { resultado: 'invalido' });
  }

  try {
    const { data, error } = await admin.rpc('aplicar_evento_hotmart', { p: cuerpo });
    if (error) throw error;

    const resultado = (data ?? {}) as { resultado?: string };
    const evento = String(cuerpo.event).toUpperCase();
    const email = correoDelEvento(cuerpo);

    // Cuenta sin contraseña para quien tiene acceso. También en un reintento marcado "duplicado":
    // si la primera vez falló al crear la cuenta, el reintento la completa (es idempotente).
    if (email && EVENTOS_DE_ACCESO.has(evento)) {
      const { data: acceso } = await admin.from('accesos').select('estado').eq('email', email).maybeSingle();
      if (acceso && (acceso.estado === 'prueba' || acceso.estado === 'activa')) {
        const { error: errCuenta } = await admin.auth.admin.createUser({ email, email_confirm: true });
        if (errCuenta && errCuenta.code !== 'email_exists' && !/already/i.test(errCuenta.message)) {
          throw errCuenta;
        }
      }
    }

    return responder(200, { resultado: resultado.resultado ?? 'ok' });
  } catch (e) {
    await registrar(String(cuerpo.id), String(cuerpo.event), 'error', e instanceof Error ? e.message : String(e));
    return responder(500, { error: 'reintentar' });
  }
});
