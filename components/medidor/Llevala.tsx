'use client';

// Llévala: ponerla en la pantalla de inicio, qué pasa con sus datos y el enlace al cuaderno.

import { useEffect, useState } from 'react';
import { BookHeart, Check, Download, Lock, MoreVertical, Share, SquarePlus, Trash2 } from 'lucide-react';

type EventoInstalar = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

function esIphone() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

function yaInstalada() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

function Paso({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--lav-soft)] text-[0.8125rem] font-bold text-[var(--brand-plum)]">
        {n}
      </span>
      <span className="pt-1 text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]">{children}</span>
    </li>
  );
}

export function Llevala({
  onBorrarTodo,
  onVerPresentacion,
  hayDatos,
}: {
  onBorrarTodo: () => void;
  onVerPresentacion: () => void;
  hayDatos: boolean;
}) {
  const [evento, setEvento] = useState<EventoInstalar | null>(null);
  const [instalada, setInstalada] = useState(yaInstalada);
  const [iphone] = useState(esIphone);
  const [confirmar, setConfirmar] = useState(false);

  useEffect(() => {
    const antes = (e: Event) => {
      e.preventDefault();
      setEvento(e as EventoInstalar);
    };
    const lista = () => {
      setInstalada(true);
      setEvento(null);
    };
    window.addEventListener('beforeinstallprompt', antes);
    window.addEventListener('appinstalled', lista);
    return () => {
      window.removeEventListener('beforeinstallprompt', antes);
      window.removeEventListener('appinstalled', lista);
    };
  }, []);

  const instalar = async () => {
    if (!evento) return;
    await evento.prompt();
    const { outcome } = await evento.userChoice;
    if (outcome === 'accepted') setInstalada(true);
    setEvento(null);
  };

  const pasosAndroid = (
    <ol className="mt-4 flex flex-col gap-3">
      <Paso n={1}>
        Abre esta página en <strong className="text-[var(--text-primary)]">Chrome</strong>.
      </Paso>
      <Paso n={2}>
        Toca los tres puntos <MoreVertical className="inline size-4 align-[-0.125rem]" aria-label="tres puntos" /> arriba a la derecha.
      </Paso>
      <Paso n={3}>
        Elige <strong className="text-[var(--text-primary)]">«Agregar a la pantalla principal»</strong> o
        «Instalar app».
      </Paso>
    </ol>
  );
  const pasosIphone = (
    <ol className="mt-4 flex flex-col gap-3">
      <Paso n={1}>
        Abre esta página en <strong className="text-[var(--text-primary)]">Safari</strong>.
      </Paso>
      <Paso n={2}>
        Toca el botón de compartir <Share className="inline size-4 align-[-0.125rem]" aria-label="compartir" /> abajo.
      </Paso>
      <Paso n={3}>
        Elige <strong className="text-[var(--text-primary)]">«Agregar a inicio»</strong>{' '}
        <SquarePlus className="inline size-4 align-[-0.125rem]" aria-hidden="true" /> y toca «Agregar».
      </Paso>
    </ol>
  );

  return (
    <div>
      <p className="text-[0.8125rem] font-bold tracking-[0.14em] text-[var(--brand-plum)] uppercase">Llévala contigo</p>
      <h1 className="mt-1 font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]">
        Tenla a un toque, como una app
      </h1>
      <p className="mt-2 text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]">
        Guárdala en la pantalla de inicio de tu celular y ábrela cada noche para marcar tus logros. Funciona
        aunque no tengas internet.
      </p>

      {/* Instalar */}
      <section aria-label="Ponerla en tu celular" className="borde-degrade mt-6 rounded-[var(--radius-card)] p-4 shadow-[var(--elev-1)]">
        {instalada ? (
          <p className="flex items-center gap-3 text-[0.9375rem] font-semibold text-[var(--olive)]">
            <span className="flex size-8 items-center justify-center rounded-full bg-[var(--olive)] text-[var(--surface)]">
              <Check className="size-4" strokeWidth={3} aria-hidden="true" />
            </span>
            Ya la tienes en tu celular.
          </p>
        ) : evento ? (
          <>
            <p className="text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]">
              Tu celular permite instalarla con un toque.
            </p>
            <button type="button" className="btn-3d mt-4" onClick={instalar}>
              <Download className="size-5" aria-hidden="true" />
              Ponerla en mi celular
            </button>
          </>
        ) : (
          <>
            <h2 className="font-[family-name:var(--font-display)] text-[1.125rem] font-bold text-[var(--text-primary)]">
              {iphone ? 'En tu iPhone' : 'En tu Android'}
            </h2>
            {iphone ? pasosIphone : pasosAndroid}
            <details className="mt-4 border-t border-[var(--border-sand)] pt-3">
              <summary className="flex min-h-11 cursor-pointer items-center text-[0.875rem] font-semibold text-[var(--brand-plum)]">
                {iphone ? '¿Tienes Android?' : '¿Tienes iPhone?'}
              </summary>
              {iphone ? pasosAndroid : pasosIphone}
            </details>
          </>
        )}
      </section>

      {/* Privacidad */}
      <section aria-label="Tus datos" className="tarjeta-3d mt-6 flex gap-3 p-4">
        <span className="gota" aria-hidden="true">
          <Lock className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-display)] text-[1.125rem] font-bold text-[var(--text-primary)]">
            Tus logros son solo tuyos
          </h2>
          <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
            Se guardan en este celular. No pedimos tu correo ni los vemos. Si borras los datos del navegador
            o cambias de celular, empiezas de cero.
          </p>
        </div>
      </section>

      {/* Cuaderno */}
      <section aria-label="Tu cuaderno" className="tarjeta-3d mt-6 flex gap-3 p-4">
        <span className="gota gota-ambar" aria-hidden="true">
          <BookHeart className="size-5" />
        </span>
        <div className="min-w-0">
          <h2 className="font-[family-name:var(--font-display)] text-[1.125rem] font-bold text-[var(--text-primary)]">
            Tu medidor y tu cuaderno van juntos
          </h2>
          <p className="mt-1 text-[0.875rem] leading-relaxed text-[var(--text-secondary)]">
            El cuaderno <em>De Luchar a Merecer</em> te acompaña paso a paso, en 21 pasos. Aquí marcas lo que
            ya vas logrando cada día.
          </p>
          <a
            href="https://delucharamerecer.com"
            className="mt-3 inline-flex min-h-11 items-center text-[0.875rem] font-bold text-[var(--brand-plum)] underline decoration-[var(--lav)] decoration-2 underline-offset-4"
          >
            Conocer el cuaderno
          </a>
        </div>
      </section>

      <button
        type="button"
        onClick={onVerPresentacion}
        className="mt-6 flex min-h-12 w-full items-center justify-center gap-2 rounded-full border border-[var(--border-sand)] bg-[var(--surface)] text-[1rem] font-bold text-[var(--brand-plum)] shadow-[0_2px_0_var(--sand-deep),var(--luz)] transition-transform duration-100 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)]"
      >
        Ver la presentación otra vez
      </button>

      {/* Borrar datos (irreversible → confirmación) */}
      {hayDatos && (
        <section aria-label="Empezar de cero" className="mt-8 text-center">
          {confirmar ? (
            <div role="alertdialog" aria-labelledby="borrar-titulo" className="tarjeta-3d p-4">
              <p id="borrar-titulo" className="text-[0.9375rem] font-semibold text-[var(--text-primary)]">
                ¿Borrar todos tus logros?
              </p>
              <p className="mt-1 text-[0.875rem] text-[var(--text-secondary)]">
                Se borran de este celular y no se pueden recuperar.
              </p>
              <div className="mt-4 flex gap-3">
                <button type="button" className="btn-suave flex-1 border border-[var(--border-sand)]" onClick={() => setConfirmar(false)}>
                  Mejor no
                </button>
                <button
                  type="button"
                  className="flex min-h-11 flex-1 items-center justify-center rounded-full bg-[var(--error)] text-[0.875rem] font-bold text-[var(--surface)] transition-transform duration-100 active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--error)]"
                  onClick={() => {
                    onBorrarTodo();
                    setConfirmar(false);
                  }}
                >
                  Sí, borrar
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmar(true)}
              className="inline-flex min-h-11 items-center gap-2 px-4 text-[0.8125rem] font-semibold text-[var(--text-tertiary)]"
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Borrar mis logros y empezar de cero
            </button>
          )}
        </section>
      )}
    </div>
  );
}
