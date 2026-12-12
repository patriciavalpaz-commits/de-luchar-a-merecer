// Avisos por correo del ciclo de vida de la suscripción "Mi Refugio" (58):
//   bienvenida · aviso antes del primer cobro · aviso antes de renovar el anual · pago fallido.
// Lo dispara el reloj de la base (pg_cron) cada 15 minutos con una llave interna guardada en Vault.
// Cada aviso se envía UNA vez (tabla avisos_enviados + clave de idempotencia en Resend).
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const SITIO = 'https://delucharamerecer.com';
const REMITENTE = 'Lía de Mi Refugio <acceso@delucharamerecer.com>';
const RESPONDER_A = 'delucharamerecer@gmail.com';

// Colores de la marca (tokens del correo: los clientes de correo no leen variables CSS).
const C = { fondo: '#FAF5EE', tarjeta: '#FFFDF9', borde: '#E6D8C3', texto: '#231F20', suave: '#5E5550', ciruela: '#5B2346', ambar: '#8F5C0E' };

const PRECIO: Record<string, string> = { anual: 'US$39 al año', mensual: 'US$7.99 al mes' };

type Aviso = { email: string; tipo: string; referencia: string; plan: string | null; estado: string; fecha: string | null };

async function huella(texto: string): Promise<Uint8Array> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texto)));
}
async function iguales(a: string, b: string): Promise<boolean> {
  const [x, y] = await Promise.all([huella(a), huella(b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i];
  return d === 0;
}

function fechaLarga(iso: string | null): string {
  if (!iso) return 'pronto';
  return new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'long', timeZone: 'UTC' });
}

function boton(texto: string, url: string): string {
  return `<a href="${url}" style="display:inline-block;background:${C.ambar};color:#FFFFFF;text-decoration:none;font-weight:700;padding:14px 24px;border-radius:999px;font-size:16px">${texto}</a>`;
}

function plantilla(titulo: string, parrafos: string[], accion?: { texto: string; url: string }, nota?: string): string {
  return `<!doctype html><html lang="es"><body style="margin:0;background:${C.fondo};font-family:Montserrat,Arial,sans-serif;color:${C.texto}">
<div style="max-width:520px;margin:0 auto;padding:32px 16px">
  <p style="margin:0 0 16px;font-family:Georgia,serif;font-size:18px;color:${C.ciruela}">De Luchar a <em>Merecer</em></p>
  <div style="background:${C.tarjeta};border:1px solid ${C.borde};border-radius:20px;padding:24px">
    <h1 style="margin:0 0 16px;font-family:Georgia,serif;font-size:24px;line-height:1.25;color:${C.texto}">${titulo}</h1>
    ${parrafos.map((p) => `<p style="margin:0 0 12px;font-size:16px;line-height:1.6">${p}</p>`).join('')}
    ${accion ? `<p style="margin:24px 0 8px">${boton(accion.texto, accion.url)}</p>` : ''}
    ${nota ? `<p style="margin:16px 0 0;font-size:14px;line-height:1.5;color:${C.suave}">${nota}</p>` : ''}
    <p style="margin:24px 0 0;font-family:Georgia,serif;font-style:italic;font-size:18px;color:${C.ciruela}">Con cariño, Lía</p>
  </div>
  <p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:${C.suave}">Te escribimos porque tienes una suscripción a Mi Refugio. ¿Dudas? Responde este correo.</p>
</div></body></html>`;
}

function correo(a: Aviso): { asunto: string; html: string } {
  const precio = PRECIO[a.plan ?? ''] ?? 'tu plan';
  const cancelar = `<a href="${SITIO}/cancelar" style="color:${C.ciruela}">cómo cancelar</a>`;
  switch (a.tipo) {
    case 'bienvenida':
      return {
        asunto: 'Tu refugio está listo',
        html: plantilla(
          'Tu refugio está listo',
          [
            'Ya tienes tu lugar en Mi Refugio. Para entrar no necesitas contraseña: escribe este mismo correo y te llega un código.',
            a.estado === 'prueba'
              ? `Tus 7 días gratis empezaron hoy. Antes de tu primer cobro te escribo para recordártelo, para que decidas con calma.`
              : 'Cada día te espera una carta mía, escrita según cómo llegas.',
          ],
          { texto: 'Entrar a mi refugio', url: `${SITIO}/app/entrar` },
          'Guarda este correo: aquí tienes siempre el enlace para volver.',
        ),
      };
    case 'aviso_cobro':
      return {
        asunto: 'Mañana termina tu prueba gratis',
        html: plantilla(
          'Mañana termina tu prueba gratis',
          [
            `Tu prueba de Mi Refugio termina el <strong>${fechaLarga(a.fecha)}</strong>. Ese día Hotmart hará tu primer cobro de <strong>${precio}</strong>.`,
            `Si quieres seguir, no tienes que hacer nada. Si prefieres no seguir, cancela antes de esa fecha y no se te cobra: te explico ${cancelar}.`,
          ],
          { texto: 'Seguir en mi refugio', url: `${SITIO}/app/entrar` },
        ),
      };
    case 'renovacion_anual':
      return {
        asunto: 'Tu plan anual se renueva en 7 días',
        html: plantilla(
          'Tu plan anual se renueva pronto',
          [
            `El <strong>${fechaLarga(a.fecha)}</strong> se renueva tu plan anual de Mi Refugio (<strong>${precio}</strong>), cobrado por Hotmart.`,
            `Si quieres seguir, no tienes que hacer nada. Si no, puedes cancelar antes de esa fecha: te explico ${cancelar}.`,
          ],
          { texto: 'Ir a mi refugio', url: `${SITIO}/app/entrar` },
        ),
      };
    default:
      return {
        asunto: 'Tu pago no pasó (tu refugio sigue abierto)',
        html: plantilla(
          'Tu pago no pasó',
          [
            `Hotmart no pudo hacer el cobro de tu suscripción. No te preocupes: tu refugio sigue abierto hasta el <strong>${fechaLarga(a.fecha)}</strong> y tu avance está guardado.`,
            'Para que no se pause, actualiza tu tarjeta o medio de pago en tu cuenta de Hotmart, con el mismo correo de tu compra.',
          ],
          { texto: 'Actualizar mi pago en Hotmart', url: 'https://consumer.hotmart.com' },
          'Si ya lo resolviste, ignora este correo.',
        ),
      };
  }
}

function responder(estado: number, cuerpo: Record<string, unknown>): Response {
  return new Response(JSON.stringify(cuerpo), { status: estado, headers: { 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return responder(405, { error: 'metodo' });

  const { data: secreto, error: errSecreto } = await admin.rpc('secreto_avisos');
  if (errSecreto || typeof secreto !== 'string' || !(await iguales(req.headers.get('x-avisos') ?? '', secreto))) {
    return responder(401, { error: 'no autorizado' });
  }

  const clave = Deno.env.get('RESEND_API_KEY');
  if (!clave) return responder(503, { error: 'falta RESEND_API_KEY en los secretos de la función' });

  const { data, error } = await admin.rpc('avisos_pendientes');
  if (error) return responder(500, { error: error.message });

  const resultados: Record<string, number> = { enviados: 0, fallidos: 0 };
  for (const aviso of (data ?? []) as Aviso[]) {
    const { asunto, html } = correo(aviso);
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${clave}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `${aviso.tipo}:${aviso.email}:${aviso.referencia}`,
      },
      body: JSON.stringify({ from: REMITENTE, to: [aviso.email], reply_to: RESPONDER_A, subject: asunto, html }),
    });
    if (!r.ok) {
      resultados.fallidos++;
      console.error('Resend rechazó un aviso', aviso.tipo, r.status, (await r.text()).slice(0, 200));
      continue;
    }
    const { error: errGuardar } = await admin
      .from('avisos_enviados')
      .insert({ email: aviso.email, tipo: aviso.tipo, referencia: aviso.referencia });
    if (errGuardar) console.error('No se pudo anotar el aviso enviado', aviso.tipo, errGuardar.message);
    resultados.enviados++;
  }
  return responder(200, resultados);
});
