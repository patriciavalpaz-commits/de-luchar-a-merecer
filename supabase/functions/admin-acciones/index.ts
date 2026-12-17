// Acciones del panel de la dueña: dar acceso a mano, reenviar el correo de acceso y quitar acceso.
// Seguridad (09/26/27): 1) Supabase verifica la firma del token (verify_jwt) · 2) aquí se pregunta a la
// base, CON EL TOKEN DE QUIEN LLAMA, si es administradora (es_admin) · 3) recién entonces se usa la llave
// de servicio, que nunca sale del servidor. Todo queda en acciones_admin.
import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2';
import { C, plantilla } from '../_shared/plantilla.ts';

const URL_SB = Deno.env.get('SUPABASE_URL')!;
const admin = createClient(URL_SB, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const SITIO = 'https://delucharamerecer.com';
const REMITENTE = 'Lía de Mi Refugio <acceso@delucharamerecer.com>';
const RESPONDER_A = 'delucharamerecer@gmail.com';
const ORIGENES = new Set(['https://delucharamerecer.com', 'https://www.delucharamerecer.com', 'http://localhost:3210', 'http://localhost:3000']);
const DURACIONES = new Set([7, 31, 366]);
const CORREO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

function cabeceras(origen: string | null): Record<string, string> {
  const h: Record<string, string> = { 'Content-Type': 'application/json', Vary: 'Origin' };
  if (origen && ORIGENES.has(origen)) {
    h['Access-Control-Allow-Origin'] = origen;
    h['Access-Control-Allow-Headers'] = 'authorization, x-client-info, apikey, content-type';
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
  }
  return h;
}

function escapar(t: string): string {
  return t.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

function fechaLarga(iso: string): string {
  return new Date(iso).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

function correoAcceso(nombre: string | null, hasta: string | null, viaHotmart: boolean): { asunto: string; html: string } {
  const saludo = nombre ? `Hola, ${escapar(nombre)}.` : 'Hola.';
  const parrafos = [
    `${saludo} Ya tienes tu lugar en Mi Refugio.`,
    'Para entrar no necesitas contraseña: toca el botón, escribe <strong>este mismo correo</strong> y te llega un código de 6 números.',
  ];
  if (!viaHotmart) {
    parrafos.push(hasta ? `Tu acceso está abierto hasta el <strong>${fechaLarga(hasta)}</strong>.` : 'Tu acceso no tiene fecha de fin.');
  }
  return {
    asunto: 'Tu acceso a Mi Refugio',
    html: plantilla(
      'Tu refugio te está esperando',
      parrafos,
      { texto: 'Entrar a mi refugio', url: `${SITIO}/app/entrar` },
      `Si el código no te llega, revisa la carpeta de spam o promociones. ¿Dudas? Responde este correo y te ayudo.`,
      viaHotmart
        ? 'Te escribimos porque tienes una suscripción a Mi Refugio. ¿Dudas? Responde este correo.'
        : `Te escribimos porque <span style="color:${C.ciruela}">De Luchar a Merecer</span> te dio acceso a Mi Refugio. ¿Dudas? Responde este correo.`,
    ),
  };
}

async function asegurarCuenta(email: string): Promise<void> {
  const { error } = await admin.auth.admin.createUser({ email, email_confirm: true });
  if (error && error.code !== 'email_exists' && !/already/i.test(error.message)) throw error;
}

async function enviarAcceso(email: string, nombre: string | null, hasta: string | null, viaHotmart: boolean): Promise<boolean> {
  const clave = Deno.env.get('RESEND_API_KEY');
  if (!clave) return false;
  const { asunto, html } = correoAcceso(nombre, hasta, viaHotmart);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${clave}`,
      'Content-Type': 'application/json',
      // Evita duplicados por doble toque: misma clienta en el mismo minuto = un solo correo.
      'Idempotency-Key': `acceso-manual:${email}:${new Date().toISOString().slice(0, 16)}`,
    },
    body: JSON.stringify({ from: REMITENTE, to: [email], reply_to: RESPONDER_A, subject: asunto, html }),
  });
  if (!r.ok) console.error('Resend rechazó el correo de acceso', r.status, (await r.text()).slice(0, 200));
  return r.ok;
}

Deno.serve(async (req) => {
  const h = cabeceras(req.headers.get('origin'));
  const responder = (estado: number, cuerpo: Record<string, unknown>) => new Response(JSON.stringify(cuerpo), { status: estado, headers: h });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: h });
  if (req.method !== 'POST') return responder(405, { error: 'metodo' });

  // ¿Quién llama? Se pregunta con SU token (no con la llave de servicio).
  const token = req.headers.get('authorization') ?? '';
  const comoElla = createClient(URL_SB, Deno.env.get('SUPABASE_ANON_KEY')!, {
    global: { headers: { Authorization: token } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: usuario } = await comoElla.auth.getUser();
  const { data: esAdmin } = await comoElla.rpc('es_admin');
  if (!usuario?.user?.email || esAdmin !== true) return responder(403, { error: 'sin_permiso' });
  const quien = usuario.user.email.toLowerCase();

  let cuerpo: { accion?: string; email?: string; nombre?: string; dias?: number | null };
  try {
    cuerpo = await req.json();
  } catch {
    return responder(400, { error: 'datos' });
  }
  const email = String(cuerpo.email ?? '').trim().toLowerCase();
  if (!CORREO.test(email) || email.length > 254) return responder(400, { error: 'correo' });

  try {
    if (cuerpo.accion === 'dar_acceso') {
      const dias = cuerpo.dias === null ? null : Number(cuerpo.dias);
      if (dias !== null && !DURACIONES.has(dias)) return responder(400, { error: 'duracion' });
      const nombre = String(cuerpo.nombre ?? '').trim().slice(0, 80) || null;
      const { data, error } = await admin.rpc('admin_dar_acceso', { p_admin: quien, p_email: email, p_nombre: nombre, p_dias: dias });
      if (error) throw error;
      const r = data as { resultado: string; hasta?: string | null; estado?: string };
      if (r.resultado === 'ya_tenia') return responder(200, { resultado: 'ya_tenia', estado: r.estado });
      await asegurarCuenta(email);
      const enviado = await enviarAcceso(email, nombre, r.hasta ?? null, false);
      await admin.rpc('admin_registrar', { p_admin: quien, p_accion: enviado ? 'correo_acceso' : 'correo_acceso_fallo', p_email: email, p_detalle: null });
      return responder(200, { resultado: 'ok', correo: enviado });
    }

    if (cuerpo.accion === 'reenviar') {
      const { data: a } = await admin.from('accesos').select('estado, nombre, acceso_hasta').eq('email', email).maybeSingle();
      if (!a) return responder(404, { error: 'no_existe' });
      const vigente =
        a.estado === 'prueba' || a.estado === 'activa' ||
        (a.estado === 'manual' && (!a.acceso_hasta || new Date(a.acceso_hasta) > new Date())) ||
        ((a.estado === 'cancelada' || a.estado === 'atrasada') && a.acceso_hasta && new Date(a.acceso_hasta) > new Date());
      if (!vigente) return responder(409, { error: 'sin_acceso', estado: a.estado });
      await asegurarCuenta(email);
      const enviado = await enviarAcceso(email, a.nombre, a.acceso_hasta, a.estado !== 'manual');
      await admin.rpc('admin_registrar', { p_admin: quien, p_accion: enviado ? 'reenviar_acceso' : 'reenviar_acceso_fallo', p_email: email, p_detalle: null });
      return enviado ? responder(200, { resultado: 'ok' }) : responder(502, { error: 'correo' });
    }

    if (cuerpo.accion === 'quitar_acceso') {
      const { data, error } = await admin.rpc('admin_quitar_acceso', { p_admin: quien, p_email: email });
      if (error) throw error;
      const r = data as { resultado: string; estado_anterior?: string };
      return responder(r.resultado === 'ok' ? 200 : 404, r);
    }

    return responder(400, { error: 'accion' });
  } catch (e) {
    console.error('admin-acciones falló', cuerpo.accion, e instanceof Error ? e.message : String(e));
    return responder(500, { error: 'interno' });
  }
});
