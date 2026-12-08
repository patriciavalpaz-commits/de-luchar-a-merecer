"use client";

// Presentación de Mi Medidor de Merecer: 3 tarjetas tipo "historia" que se ven al abrir la app
// por primera vez (y desde "Instalar" cuando ella quiera). Inspiradas en las referencias de la
// dueña (amanecer con la protagonista + celular · cielo nocturno con un centro luminoso), con
// Lía y la marca. Sin dinero ni lujo: la marca no promete abundancia.

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ChevronRight, Flower2, Moon, Sparkles, X } from "lucide-react";
import type { ComponentType } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;
const TOTAL = 3;

/** Entrada escalonada (clase .entra en app.css): cada elemento llega 50ms después del anterior. */
const orden = (n: number) => ({ "--i": n }) as CSSProperties;

/** Estrellas fijas del cielo nocturno (x, y en %, radio en px, opacidad). */
const ESTRELLAS: [number, number, number, number][] = [
  [8, 6, 1, 0.7],
  [22, 12, 1.5, 0.9],
  [37, 4, 1, 0.5],
  [55, 9, 1, 0.8],
  [71, 5, 1.5, 0.6],
  [88, 11, 1, 0.9],
  [14, 22, 1, 0.5],
  [93, 26, 1.5, 0.7],
  [5, 38, 1, 0.8],
  [96, 44, 1, 0.5],
  [10, 58, 1.5, 0.6],
  [91, 62, 1, 0.9],
  [6, 74, 1, 0.7],
  [94, 79, 1.5, 0.5],
  [18, 88, 1, 0.8],
  [33, 94, 1, 0.5],
  [62, 91, 1.5, 0.7],
  [80, 95, 1, 0.6],
  [47, 20, 1, 0.4],
  [28, 70, 1, 0.4],
  [74, 72, 1, 0.4],
  [50, 84, 1, 0.5],
];

/** Destellos de cuatro puntas, como los de la referencia de amanecer. */
function Destello({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 0 C13 8 16 11 24 12 C16 13 13 16 12 24 C11 16 8 13 0 12 C8 11 11 8 12 0 Z"
        fill="currentColor"
      />
    </svg>
  );
}

function Amanecer() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[linear-gradient(180deg,var(--lav-deep)_0%,var(--lav-soft)_30%,var(--sunset)_62%,var(--bg)_100%)]">
      <Destello className="absolute top-8 left-8 size-4 text-[var(--surface)]" />
      <Destello className="absolute top-24 right-16 size-3 text-[var(--surface)]" />
      <Destello className="absolute top-40 left-12 size-2 text-[var(--surface)]" />
      <Moon
        className="absolute top-6 right-6 size-8 -rotate-12 text-[var(--surface)]"
        strokeWidth={1.25}
        aria-hidden="true"
      />

      <div className="relative z-10 px-6 pt-12 text-center">
        <Destello className="mx-auto mb-2 size-4 text-[var(--lav)]" />
        <h2
          style={orden(0)}
          className="entra font-[family-name:var(--font-display)] text-[2.5rem] leading-[1.05] font-bold text-[var(--brand-plum)]"
        >
          Siéntelo.
          <br />
          <span className="italic">Merécelo.</span>
        </h2>
        <p
          style={orden(1)}
          className="entra mx-auto mt-3 max-w-[16rem] text-[1rem] text-[var(--text-secondary)]"
        >
          Un ritual sereno para celebrar lo que sí hiciste hoy
        </p>
      </div>

      <div style={orden(2)} className="entra relative mt-auto h-[64%]">
        <Image
          src="/img/lia-esperanza.webp"
          alt="Lía sonríe con los ojos cerrados entre la lavanda, al atardecer"
          fill
          sizes="(max-width: 448px) 90vw, 400px"
          className="object-cover object-[30%_20%] [mask-image:linear-gradient(to_bottom,transparent,black_22%)]"
          priority
        />
        <div
          style={orden(3)}
          className="entra absolute right-3 bottom-4 w-[8.5rem] rotate-[4deg] rounded-[1.5rem] bg-[var(--noche)] p-1.5 shadow-[0_24px_48px_-12px_rgb(var(--tinta-rgb)/0.55)]"
        >
          <Image
            src="/img/landing/medidor-celular.webp"
            alt="La pantalla Hoy de Mi Medidor de Merecer"
            width={720}
            height={1560}
            sizes="136px"
            className="w-full rounded-[1.125rem]"
          />
        </div>
      </div>
    </div>
  );
}

function Noche() {
  const reduce = useReducedMotion();
  return (
    <div className="relative flex h-full flex-col items-center overflow-hidden bg-[radial-gradient(circle_at_50%_55%,var(--noche-2)_0%,var(--noche)_62%)] px-6 pt-12 pb-6 text-center">
      <svg className="absolute inset-0 size-full" aria-hidden="true">
        {ESTRELLAS.map(([x, y, r, o]) => (
          <circle
            key={`${x}-${y}`}
            cx={`${x}%`}
            cy={`${y}%`}
            r={r}
            fill="var(--lila-luz)"
            opacity={o}
          />
        ))}
      </svg>

      <h2
        style={orden(0)}
        className="entra relative font-[family-name:var(--font-display)] text-[3rem] leading-none font-bold text-[var(--lila-luz)]"
      >
        Merecer
      </h2>
      <div
        style={orden(2)}
        className="entra relative mt-4 flex w-full items-center gap-3"
        aria-hidden="true"
      >
        <span className="h-px flex-1 bg-[linear-gradient(90deg,transparent,var(--lila-luz))]" />
        <Moon
          className="size-5 text-[var(--accent-on-dark)]"
          strokeWidth={1.5}
        />
        <span className="h-px flex-1 bg-[linear-gradient(270deg,transparent,var(--lila-luz))]" />
      </div>
      <p
        style={orden(3)}
        className="entra relative mt-4 font-[family-name:var(--font-display)] text-[1.25rem] text-[var(--lila-luz)]"
      >
        Lo pequeño también cuenta
      </p>

      {/* El centro luminoso: Lía libre dentro de su medidor encendido */}
      <div style={orden(1)} className="entra relative my-auto size-[17.5rem]">
        {/* Halo grande que sale del aro, como la luz que irradia el centro de la referencia */}
        <div
          className="absolute -inset-16 rounded-full bg-[radial-gradient(circle,color-mix(in_oklab,var(--accent-on-dark)_75%,transparent)_0%,color-mix(in_oklab,var(--lav)_40%,transparent)_40%,transparent_70%)]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-4 rounded-full bg-[var(--accent-on-dark)] opacity-60 blur-2xl"
          aria-hidden="true"
        />
        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 size-full -rotate-90"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="anillo-noche" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--sunset)" />
              <stop offset="100%" stopColor="var(--accent-on-dark)" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="var(--lila-luz)"
            strokeOpacity="0.18"
            strokeWidth="2.5"
          />
          <motion.circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke="url(#anillo-noche)"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: reduce ? 1 : 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.2 }}
          />
        </svg>
        <div className="absolute inset-[0.875rem] overflow-hidden rounded-full border border-[var(--accent-on-dark)] bg-[var(--noche-2)] shadow-[0_0_48px_color-mix(in_oklab,var(--accent-on-dark)_55%,transparent)]">
          <Image
            src="/img/lia-libre.webp"
            alt="Lía baila libre entre la lavanda"
            fill
            sizes="252px"
            className="object-cover object-[50%_25%]"
            priority
          />
          <div
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,color-mix(in_oklab,var(--accent-on-dark)_70%,transparent),transparent_70%)] opacity-40 mix-blend-screen"
            aria-hidden="true"
          />
        </div>
        <Destello className="absolute -top-1 right-6 size-5 text-[var(--accent-on-dark)]" />
        <Destello className="absolute bottom-4 -left-1 size-3 text-[var(--lila-luz)]" />
      </div>

      <p
        style={orden(4)}
        className="entra relative font-[family-name:var(--font-display)] text-[1.875rem] font-bold text-[var(--lila-luz)] italic"
      >
        Hoy empiezas tú
      </p>
    </div>
  );
}

const PASOS: {
  Icono: ComponentType<{
    className?: string;
    "aria-hidden"?: boolean | "true";
  }>;
  t: string;
  d: string;
}[] = [
  {
    Icono: Flower2,
    t: "Marca tus logros",
    d: "Tomé agua, pedí ayuda, descansé sin culpa.",
  },
  {
    Icono: MiniAnillo,
    t: "Llena tu medidor",
    d: "Con 5 logros, tu día queda completo.",
  },
  {
    Icono: Sparkles,
    t: "Lía celebra contigo",
    d: "Y cada mañana te deja un mensaje.",
  },
];

function MiniAnillo(props: {
  className?: string;
  "aria-hidden"?: boolean | "true";
}) {
  // Mini anillo a medio llenar: el medidor en miniatura.
  return (
    <svg viewBox="0 0 24 24" fill="none" {...props}>
      <circle
        cx="12"
        cy="12"
        r="8"
        stroke="currentColor"
        strokeOpacity="0.3"
        strokeWidth="2.5"
      />
      <path
        d="M12 4 a8 8 0 0 1 6.9 12"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ComoFunciona() {
  return (
    <div className="app-fondo relative flex h-full flex-col overflow-hidden px-6 pt-10 pb-6">
      <div
        style={orden(0)}
        className="entra mx-auto size-24 overflow-hidden rounded-full border-4 border-[var(--surface)] bg-[var(--lav-soft)] shadow-[var(--elev-2)]"
      >
        <Image
          src="/img/lia-respira.webp"
          alt="Lía respira tranquila"
          width={192}
          height={192}
          priority
          className="size-full object-cover object-[50%_12%]"
        />
      </div>
      <p
        style={orden(1)}
        className="entra mt-4 text-center text-[0.8125rem] font-bold tracking-[0.18em] text-[var(--brand-plum)] uppercase"
      >
        Mi medidor de{" "}
        <span className="font-[family-name:var(--font-script)] text-[1.25rem] tracking-normal normal-case">
          Merecer
        </span>
      </p>
      <h2
        style={orden(2)}
        className="entra mt-1 text-center font-[family-name:var(--font-display)] text-[1.875rem] font-bold text-[var(--text-primary)]"
      >
        Así de fácil
      </h2>
      <ol className="mt-6 space-y-3">
        {PASOS.map(({ Icono, t, d }, i) => (
          <li
            key={t}
            style={orden(i + 3)}
            className="entra tarjeta-3d flex items-center gap-3 p-4"
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-[var(--lav-soft)] text-[var(--brand-plum)]">
              <Icono className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[1rem] font-bold text-[var(--text-primary)]">
                <span className="sr-only">Paso {i + 1}: </span>
                {t}
              </p>
              <p className="text-[0.8125rem] text-[var(--text-secondary)]">
                {d}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-auto pt-4 text-center text-[0.8125rem] text-[var(--text-tertiary)]">
        Sin registrarte. Tus logros se guardan solo en tu celular.
      </p>
    </div>
  );
}

export function Presentacion({
  abierta,
  onCerrar,
}: {
  abierta: boolean;
  onCerrar: () => void;
}) {
  const reduce = useReducedMotion();
  const [paso, setPaso] = useState(0);
  const [dir, setDir] = useState(1);
  const dialogoRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const tarjetaRef = useRef<HTMLDivElement>(null);

  const ir = useCallback(
    (n: number) => {
      if (n >= TOTAL) return onCerrar();
      if (n < 0) return;
      setDir(n > paso ? 1 : -1);
      setPaso(n);
    },
    [paso, onCerrar],
  );

  // Mientras la presentación está abierta, la pantalla de atrás no se desplaza.
  useEffect(() => {
    if (!abierta) return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = antes;
    };
  }, [abierta]);

  // Foco: entra al botón principal al abrir, no se escapa con Tab y vuelve a donde estaba al cerrar.
  useEffect(() => {
    if (!abierta) return;
    const previo = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => ctaRef.current?.focus(), 50);
    return () => {
      window.clearTimeout(t);
      previo?.focus?.();
    };
  }, [abierta]);

  useEffect(() => {
    if (!abierta) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Tab" && dialogoRef.current) {
        const enfocables = Array.from(
          dialogoRef.current.querySelectorAll<HTMLElement>(
            'button:not([tabindex="-1"]), a[href]',
          ),
        );
        const primero = enfocables[0];
        const ultimoEl = enfocables[enfocables.length - 1];
        if (e.shiftKey && document.activeElement === primero) {
          e.preventDefault();
          ultimoEl?.focus();
        } else if (!e.shiftKey && document.activeElement === ultimoEl) {
          e.preventDefault();
          primero?.focus();
        }
      }
      if (e.key === "Escape") onCerrar();
      if (e.key === "ArrowRight") ir(paso + 1);
      if (e.key === "ArrowLeft") ir(paso - 1);
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [abierta, paso, ir, onCerrar]);

  const ultimo = paso === TOTAL - 1;
  const oscuro = paso === 1;

  return (
    <AnimatePresence onExitComplete={() => setPaso(0)}>
      {abierta && (
        <motion.div
          ref={dialogoRef}
          role="dialog"
          aria-modal="true"
          aria-label="Presentación de Mi Medidor de Merecer"
          className="fixed inset-0 z-50 flex flex-col bg-[var(--noche)] px-4 pt-4 pb-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
            {/* Barras de avance + cerrar */}
            <div className="flex items-center gap-3">
              <div className="flex flex-1 gap-1.5" aria-hidden="true">
                {Array.from({ length: TOTAL }, (_, i) => (
                  <span
                    key={i}
                    className="h-1 flex-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--surface)_25%,transparent)]"
                  >
                    <motion.span
                      className="block h-full rounded-full bg-[var(--lila-luz)]"
                      initial={false}
                      animate={{ width: i <= paso ? "100%" : "0%" }}
                      transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                    />
                  </span>
                ))}
              </div>
              <button
                type="button"
                onClick={onCerrar}
                aria-label="Cerrar la presentación"
                className="flex size-12 items-center justify-center rounded-full bg-[color-mix(in_oklab,var(--surface)_14%,transparent)] text-[var(--lila-luz)] transition-transform duration-100 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lila-luz)]"
              >
                <X className="size-6" aria-hidden="true" />
              </button>
            </div>

            {/* La tarjeta */}
            <div
              ref={tarjetaRef}
              className="relative mt-3 flex-1 overflow-hidden rounded-[2rem] shadow-[0_24px_64px_-16px_rgb(var(--tinta-rgb)/0.6)]"
            >
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.div
                  key={paso}
                  custom={dir}
                  className="absolute inset-0"
                  initial={
                    reduce ? { opacity: 0 } : { opacity: 0, x: dir * 48 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, x: dir * -48 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  drag={reduce ? false : "x"}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.2}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60) ir(paso + 1);
                    else if (info.offset.x > 60) ir(paso - 1);
                  }}
                  onTap={(_, info) => {
                    // Como las historias: tocar el tercio izquierdo regresa, el resto avanza.
                    const caja = tarjetaRef.current?.getBoundingClientRect();
                    if (!caja) return;
                    if (
                      info.point.x - window.scrollX <
                      caja.left + caja.width / 3
                    )
                      ir(paso - 1);
                    else if (paso < TOTAL - 1) ir(paso + 1);
                  }}
                >
                  {paso === 0 && <Amanecer />}
                  {paso === 1 && <Noche />}
                  {paso === 2 && <ComoFunciona />}
                </motion.div>
              </AnimatePresence>
              <p className="sr-only" aria-live="polite">
                Tarjeta {paso + 1} de {TOTAL}
              </p>
            </div>

            {/* Acciones */}
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={() => ir(paso - 1)}
                tabIndex={paso === 0 ? -1 : 0}
                aria-hidden={paso === 0}
                className={`${paso === 0 ? "invisible" : ""} min-h-12 rounded-full px-4 text-[1rem] font-semibold text-[var(--lila-luz)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--lila-luz)]`}
              >
                Atrás
              </button>
              <button
                ref={ctaRef}
                type="button"
                onClick={() => ir(paso + 1)}
                className="btn-3d flex-1"
              >
                {ultimo
                  ? "Empezar mi medidor"
                  : oscuro
                    ? "Ver cómo funciona"
                    : "Siguiente"}
                {!ultimo && (
                  <ChevronRight className="size-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
