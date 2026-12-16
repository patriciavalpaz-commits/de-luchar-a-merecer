'use client';

// ENTRAR — sin contraseña: escribe el correo de su compra, le llega un código de 6 a 8 números
// (y un enlace) y entra. La respuesta es la misma exista o no la cuenta (no revela quién compró).
// Incluye desde el día 1 la ruta de rescate "compré y no me llega" (18-VENTA-HOTMART).

import { useEffect, useRef, useState, type CSSProperties, type FormEvent } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { AlertCircle, ChevronDown, Inbox, Loader2, Mail, MailCheck, RotateCcw, ShieldCheck } from 'lucide-react';
import { supabaseNavegador } from '@/lib/supabase/navegador';
import { track } from '@/lib/medir';

type Paso = 'correo' | 'codigo';
const ESPERA_REENVIO = 60;
// Supabase manda códigos de 6 a 8 números según su ajuste: la app acepta ambos.
const CODIGO_MIN = 6;
const CODIGO_MAX = 8;
const CORREO_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EASE = [0.16, 1, 0.3, 1] as const;
const SIN_CONEXION = 'No pudimos conectarnos. Revisa tu internet y vuelve a intentarlo.';

function mensajeDeError(e: { status?: number; code?: string } | null): string | null {
  if (!e) return null;
  if (e.status === 429 || e.code === 'over_email_send_rate_limit' || e.code === 'over_request_rate_limit') {
    return 'Pediste varios códigos seguidos. Espera un minuto y vuelve a intentarlo.';
  }
  // Cuenta inexistente o registro cerrado: se responde igual que si existiera (anti-enumeración).
  if (e.code === 'otp_disabled' || e.code === 'user_not_found' || e.code === 'signup_disabled' || e.status === 422 || e.status === 400) {
    return null;
  }
  return SIN_CONEXION;
}

/** Qué le falta al correo, dicho de forma que sepa cómo arreglarlo. */
function pistaCorreo(c: string): string {
  if (!c) return 'Escribe el correo con el que compraste.';
  if (/\s/.test(c)) return 'Quítale los espacios a tu correo.';
  if (!c.includes('@')) return 'Le falta la @, por ejemplo nombre@gmail.com.';
  const [, dominio = ''] = c.split('@');
  if (!dominio || !/\.[^.]{2,}$/.test(dominio)) return 'Le falta el final, por ejemplo @gmail.com.';
  return 'Revisa tu correo: parece que tiene un error.';
}

const entra = (i: number) => ({ '--i': i }) as CSSProperties;

function Aviso({ id, texto }: { id: string; texto: string }) {
  return (
    <p id={id} role="alert" className="mt-2 flex items-start gap-2 text-[0.875rem] leading-snug text-[var(--error)]">
      <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
      {texto}
    </p>
  );
}

/** destino: a dónde va después de entrar (solo rutas internas conocidas). */
export function Entrar({ errorEnlace, destino = '/app/refugio' }: { errorEnlace: boolean; destino?: '/app/refugio' | '/admin' }) {
  const reduce = useReducedMotion();
  const router = useRouter();
  const [paso, setPaso] = useState<Paso>('correo');
  const [correo, setCorreo] = useState('');
  const [codigo, setCodigo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(errorEnlace ? 'Ese enlace ya se usó o venció. Pide un código nuevo.' : null);
  const [espera, setEspera] = useState(0);
  const [ayuda, setAyuda] = useState(false);
  const campoCorreo = useRef<HTMLInputElement>(null);
  const campoCodigo = useRef<HTMLInputElement>(null);

  // Si ya tiene la sesión abierta en este celular, va directo a su refugio.
  useEffect(() => {
    supabaseNavegador()
      .auth.getSession()
      .then(({ data }) => {
        if (data.session) router.replace(destino);
      });
  }, [router, destino]);

  useEffect(() => {
    if (espera <= 0) return;
    const t = window.setTimeout(() => setEspera((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [espera]);

  useEffect(() => {
    if (paso === 'codigo') campoCodigo.current?.focus();
  }, [paso]);

  const limpio = correo.trim().toLowerCase();

  async function pedirCodigo(e?: FormEvent) {
    e?.preventDefault();
    if (enviando) return;
    if (!CORREO_VALIDO.test(limpio)) {
      setError(pistaCorreo(limpio));
      campoCorreo.current?.focus();
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const { error: err } = await supabaseNavegador().auth.signInWithOtp({
        email: limpio,
        options: { shouldCreateUser: false, emailRedirectTo: `${window.location.origin}/app/entrar/confirmar` },
      });
      const msg = mensajeDeError(err);
      if (msg) {
        setError(msg);
        return;
      }
      setCodigo('');
      setPaso('codigo');
      setEspera(ESPERA_REENVIO);
    } catch {
      setError(SIN_CONEXION);
    } finally {
      setEnviando(false);
    }
  }

  async function verificar(token: string) {
    if (enviando) return;
    if (token.length < CODIGO_MIN) {
      setError('Escribe todos los números del código que te llegó.');
      campoCodigo.current?.focus();
      return;
    }
    setEnviando(true);
    setError(null);
    try {
      const { error: err } = await supabaseNavegador().auth.verifyOtp({ email: limpio, token, type: 'email' });
      if (err) {
        setError(
          err.status === 429
            ? 'Probaste varias veces seguidas. Espera un minuto y vuelve a intentarlo.'
            : 'Ese código no coincide o ya venció. Revísalo o pide uno nuevo.',
        );
        campoCodigo.current?.select();
        return;
      }
      track('login_completado', { via: 'codigo' });
      router.replace(destino);
    } catch {
      setError(SIN_CONEXION);
    } finally {
      setEnviando(false);
    }
  }

  function escribirCodigo(valor: string) {
    const solo = valor.replace(/\D/g, '').slice(0, CODIGO_MAX);
    setCodigo(solo);
    if (error) setError(null);
    // Al pegarlo completo, o al llegar al máximo, entra solo.
    const pegado = solo.length - codigo.length > 1;
    if ((solo.length === CODIGO_MAX || (pegado && solo.length >= CODIGO_MIN)) && codigo.length !== solo.length) void verificar(solo);
  }

  const errorId = paso === 'correo' ? 'correo-aviso' : 'codigo-aviso';

  return (
    <main className="app-fondo flex min-h-dvh flex-col px-4 pt-12 pb-8" style={{ '--paso-entrada': '70ms' } as CSSProperties}>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <div className="flex flex-1 flex-col justify-center">
        <header key={paso} className="flex flex-col items-center text-center">
          <span
            className="entra relative size-24 overflow-hidden rounded-full border-4 border-[var(--surface)] bg-[var(--lav-soft)] shadow-[var(--elev-2)]"
            style={entra(0)}
          >
            <Image src="/img/lia-esperanza.webp" alt="" fill sizes="96px" priority className="object-cover" />
          </span>
          <h1
            className="entra mt-6 font-[family-name:var(--font-display)] text-[1.875rem] leading-tight font-bold text-[var(--text-primary)]"
            style={entra(1)}
          >
            {paso === 'correo' ? (
              <>
                Vuelve a <span className="text-[var(--brand-plum)]">tu refugio</span>
              </>
            ) : (
              <>
                Revisa <span className="text-[var(--brand-plum)]">tu correo</span>
              </>
            )}
          </h1>
          <p className="entra mt-2 max-w-[20rem] text-[1rem] leading-relaxed text-[var(--text-secondary)]" style={entra(2)}>
            {paso === 'correo' ? (
              <>
                Escribe el correo <strong className="font-semibold text-[var(--text-primary)]">con el que compraste</strong>. Te
                enviamos un código para entrar, sin contraseña.
              </>
            ) : (
              <>
                Si <strong className="font-semibold [overflow-wrap:anywhere] text-[var(--text-primary)]">{limpio}</strong> tiene una
                suscripción, te llegó un código de números. También puedes tocar el enlace del correo.
              </>
            )}
          </p>
        </header>

        {paso === 'correo' ? (
          <form onSubmit={pedirCodigo} noValidate className="entra tarjeta-3d mt-6 p-4" style={entra(3)}>
            <label htmlFor="correo" className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
              Tu correo
            </label>
            <input
              id="correo"
              ref={campoCorreo}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="nombre@correo.com"
              value={correo}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => {
                setCorreo(e.target.value);
                if (error) setError(null);
              }}
              className="campo-3d mt-2"
            />
            {error && <Aviso id={errorId} texto={error} />}
            <button type="submit" className="btn-3d mt-4 w-full" aria-disabled={enviando} aria-busy={enviando}>
              {enviando ? (
                <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              ) : (
                <Mail className="size-5" aria-hidden="true" />
              )}
              {enviando ? 'Enviando tu código…' : 'Enviarme mi código'}
            </button>
            <p className="mt-3 flex items-center justify-center gap-1 text-[0.8125rem] text-[var(--text-tertiary)]">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Sin contraseñas que recordar
            </p>
          </form>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void verificar(codigo);
            }}
            noValidate
            className="entra tarjeta-3d mt-6 p-4"
            style={entra(3)}
          >
            <label htmlFor="codigo" className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
              Tu código
            </label>
            <input
              id="codigo"
              ref={campoCodigo}
              inputMode="numeric"
              autoComplete="one-time-code"
              pattern="[0-9]*"
              maxLength={CODIGO_MAX}
              placeholder="••••••••"
              value={codigo}
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
              onChange={(e) => escribirCodigo(e.target.value)}
              className="campo-3d mt-2 pl-[calc(1rem+0.4em)] text-center tracking-[0.4em] tabular-nums"
            />
            {error && <Aviso id={errorId} texto={error} />}
            <button type="submit" className="btn-3d mt-4 w-full" aria-disabled={enviando} aria-busy={enviando}>
              {enviando ? (
                <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
              ) : (
                <MailCheck className="size-5" aria-hidden="true" />
              )}
              {enviando ? 'Abriendo tu refugio…' : 'Entrar a mi refugio'}
            </button>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                className="btn-suave"
                onClick={() => {
                  setPaso('correo');
                  setError(null);
                }}
              >
                Usar otro correo
              </button>
              <button
                type="button"
                className="btn-suave"
                aria-disabled={espera > 0 || enviando}
                onClick={() => {
                  if (espera <= 0) void pedirCodigo();
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                {espera > 0 ? `Reenviar en ${espera}s` : 'Reenviar código'}
              </button>
            </div>
          </form>
        )}

        <section className="entra mt-4" style={entra(4)} aria-labelledby="ayuda-titulo">
          <button
            type="button"
            aria-expanded={ayuda}
            aria-controls="ayuda"
            onClick={() => setAyuda((a) => !a)}
            className="flex min-h-12 w-full items-center gap-3 rounded-[var(--radius-card)] px-4 text-left"
          >
            <span className="gota" aria-hidden="true">
              <Inbox className="size-5" />
            </span>
            <span id="ayuda-titulo" className="flex-1 text-[1rem] font-medium text-[var(--text-secondary)]">
              ¿Compraste y no te llega el código?
            </span>
            <ChevronDown
              className={`size-5 text-[var(--text-tertiary)] transition-transform duration-200 ${ayuda ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
          <AnimatePresence initial={false}>
            {ayuda && (
              <motion.div
                id="ayuda"
                key="ayuda"
                initial={reduce ? false : { height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={reduce ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: EASE }}
                className="-mx-4 overflow-hidden px-4 pb-6"
              >
                <ul className="tarjeta-3d mt-2 space-y-3 p-4 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
                  <li>
                    <strong className="font-semibold text-[var(--text-primary)]">Revisa spam y promociones.</strong> Puede tardar un par de
                    minutos.
                  </li>
                  <li>
                    <strong className="font-semibold text-[var(--text-primary)]">Usa el mismo correo de tu compra.</strong> Está en el correo
                    que te envió Hotmart al pagar.
                  </li>
                  <li>
                    <strong className="font-semibold text-[var(--text-primary)]">¿Sigue sin llegar?</strong> Escríbenos y te ayudamos:{' '}
                    <a
                      className="font-semibold text-[var(--brand-plum)] underline underline-offset-4"
                      href={`mailto:delucharamerecer@gmail.com?subject=${encodeURIComponent('No me llega el código de Mi Refugio')}`}
                    >
                      delucharamerecer@gmail.com
                    </a>
                  </li>
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
        </div>

        <p className="pt-8 text-center text-[0.875rem] text-[var(--text-secondary)]">
          ¿Todavía no tienes tu refugio?{' '}
          <Link href="/app/bienvenida" className="font-semibold text-[var(--brand-plum)] underline underline-offset-4">
            Empieza tus 7 días gratis
          </Link>
        </p>
      </div>
    </main>
  );
}
