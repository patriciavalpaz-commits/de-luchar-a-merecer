"use client";

// HOY — una sola misión: la carta de Lía y su paso del día arriba; cómo llega (y su permiso) después.
// Mi muro y Mi ruta viven en la barra de abajo: no se repiten aquí.

import Image from "next/image";
import { motion, useReducedMotion } from "motion/react";
import {
  BatteryLow,
  BookOpen,
  Check,
  ChevronRight,
  Lock,
  CloudRain,
  Play,
  Sprout,
  Sun,
  Wind,
  type LucideIcon,
} from "lucide-react";
import { Portada, portadaGrandeDePaso } from "./Portada";
import { Lavanda } from "../onboarding/Lavanda";
import {
  ANIMOS,
  nombreVisible,
  type AnimoId,
  type Respuestas,
} from "../onboarding/contenido";
import { claveDia, fechaLarga, sumarDias } from "../../medidor/contenido";
import { Sobre } from "./CartaVista";
import {
  cartaDeHoy,
  cuantosHechos,
  ETAPAS,
  pasoDeHoy,
  siguientePaso,
  type Datos,
} from "./datos";

const ICONO_ANIMO: Record<AnimoId, LucideIcon> = {
  tranquila: Sun,
  cansada: BatteryLow,
  abrumada: CloudRain,
  esperanza: Sprout,
};

const GRACIAS: Record<AnimoId, string> = {
  tranquila: "Qué bueno. Cuidemos esa calma.",
  cansada: "Gracias por decírmelo. Hoy vamos suave.",
  abrumada: "Gracias por decírmelo. Una cosa a la vez.",
  esperanza: "Qué bonito. Hoy la regamos juntas.",
};

const EASE = [0.16, 1, 0.3, 1] as const;

/** El único estilo de acción secundaria de Hoy: texto ciruela subrayado, 44px de alto. */
const ENLACE =
  "min-h-11 items-center justify-center gap-1.5 font-semibold text-[var(--brand-plum)] underline underline-offset-4 transition-opacity duration-100 active:opacity-70";

export function Hoy({
  datos,
  hoy,
  respuestas,
  onAnimo,
  onAbrirPaso,
  onSuelta,
  permisoDicho,
  onPermiso,
  cartaLlego,
  onCarta,
}: {
  datos: Datos;
  hoy: Date;
  respuestas: Respuestas | null;
  onAnimo: (a: AnimoId) => void;
  onAbrirPaso: (n: number) => void;
  onSuelta: () => void;
  permisoDicho: boolean;
  onPermiso: () => void;
  cartaLlego: boolean;
  onCarta: () => void;
}) {
  const reduce = useReducedMotion();
  const entrada = (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 12 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, ease: EASE, delay: i * 0.06 },
        };

  const nombre = respuestas ? nombreVisible(respuestas) : "tú";
  const tieneNombre = nombre !== "tú";
  const carta = cartaDeHoy(datos, hoy, respuestas);
  const { paso, hechoHoy } = pasoDeHoy(datos, hoy);
  const animoHoy = datos.dias[claveDia(hoy)]?.animo;
  const animoAyer = datos.dias[claveDia(sumarDias(hoy, -1))]?.animo;
  const sugerido = !animoHoy ? animoAyer : undefined;
  // Primer día: aún no hizo ningún paso ni vino antes. Se explican la ruta y el permiso una sola vez.
  const primerDia = cuantosHechos(datos) === 0 && !animoAyer;
  const etapa = paso ? ETAPAS.find((e) => e.id === paso.etapa) : undefined;
  const manana = hechoHoy ? siguientePaso(datos) : null;

  return (
    <div>
      {/* Saludo */}
      <motion.header className="flex items-center gap-3" {...entrada(0)}>
        <span className="relative size-14 shrink-0 overflow-hidden rounded-full border-2 border-[var(--surface)] shadow-[var(--elev-1)]">
          <Image
            src="/img/lia-retrato.webp"
            alt="Lía"
            fill
            sizes="56px"
            className="object-cover"
            priority
          />
        </span>
        <div className="min-w-0">
          <p className="text-[0.8125rem] font-bold tracking-[0.14em] text-[var(--text-tertiary)] uppercase">
            {fechaLarga(hoy)}
          </p>
          <h1 className="truncate font-[family-name:var(--font-display)] text-[1.25rem] leading-tight font-bold text-[var(--text-primary)]">
            {tieneNombre ? `Hola, ${nombre}` : "Hola"}
          </h1>
        </div>
      </motion.header>

      {/* El día que llega su carta al futuro, es lo primero que ve */}
      {cartaLlego && (
        <motion.button
          type="button"
          onClick={onCarta}
          className="permiso-carta mt-4 flex w-full items-center gap-3 p-3 text-left transition-transform duration-100 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)]"
          {...entrada(1)}
        >
          <span className="w-20 shrink-0">
            <Sobre />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-[family-name:var(--font-display)] text-[1rem] leading-snug font-bold text-[var(--text-primary)]">
              Llegó tu carta
            </span>
            <span className="block text-[0.8125rem] text-balance text-[var(--text-secondary)]">
              La tú de hace 3 meses te escribió
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 text-[0.875rem] font-bold text-[var(--brand-plum)]">
            Abrir
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        </motion.button>
      )}

      {/* La carta de Lía */}
      <motion.article
        aria-label="Carta de Lía"
        className="tarjeta-3d relative mt-4 overflow-hidden px-6 pt-3 pb-2"
        {...entrada(1)}
      >
        <Lavanda className="pointer-events-none absolute -right-1 -bottom-2 h-16 w-10 opacity-40" />
        <p className="font-[family-name:var(--font-script)] text-[1.5rem] leading-tight text-[var(--brand-plum)]">
          {tieneNombre ? `Querida ${nombre},` : "Querida mía,"}
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-[1rem] leading-normal text-[var(--text-primary)]">
          {carta.cuerpo}{" "}
          <strong className="font-bold text-[var(--accent)]">
            {carta.resalta}
          </strong>
          {carta.cierre ? ` ${carta.cierre}` : "."}
        </p>
        <p className="-mt-1 pr-8 text-right font-[family-name:var(--font-script)] text-[1.5rem] leading-none text-[var(--brand-plum)]">
          Lía
        </p>
      </motion.article>

      {/* El paso de hoy: portada ilustrada. Tocarla abre el paso, igual que el botón de abajo
          (que es su equivalente accesible: por eso la portada no recibe foco ni se anuncia). */}
      {paso && (
        <motion.div className="mt-4" {...entrada(2)}>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => onAbrirPaso(paso.n)}
            className="block w-full text-left transition-transform duration-100 active:scale-[0.99]"
          >
            <Portada
              id="hoy-paso"
              src={portadaGrandeDePaso(paso.n).src}
              foco={portadaGrandeDePaso(paso.n).foco}
              className="h-48 rounded-[1.25rem] [&_.portada-cintas-amplia]:[mask-image:linear-gradient(to_bottom,black_28%,transparent_46%)] shadow-[0_18px_40px_-18px_color-mix(in_oklab,var(--brand-plum)_70%,transparent),var(--elev-2)]"
            >
              <span
                className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-[linear-gradient(0deg,color-mix(in_oklab,var(--plum-deep)_75%,transparent),transparent)]"
                aria-hidden="true"
              />
              <span className="absolute inset-x-0 bottom-0 px-4 pt-4 pb-7">
                <span className="sobre-portada block text-[0.8125rem] font-semibold">
                  Paso {paso.n} de 21 · {paso.n - 1}{" "}
                  {paso.n - 1 === 1 ? "hecho" : "hechos"} · {etapa?.nombre}
                </span>
                <span className="sobre-portada mt-1 line-clamp-2 block font-[family-name:var(--font-display)] text-[1.25rem] leading-tight font-bold text-balance">
                  {paso.titulo}
                </span>
              </span>
              {/* Lo caminado: se dibuja al entrar */}
              <span
                className="absolute inset-x-4 bottom-3 h-1 overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--surface)_25%,transparent)]"
                role="progressbar"
                aria-label="Pasos hechos"
                aria-valuemin={0}
                aria-valuemax={21}
                aria-valuenow={paso.n - 1}
              >
                <motion.span
                  className="block h-full rounded-full bg-[var(--sunset)]"
                  initial={{
                    width: reduce ? `${((paso.n - 1) / 21) * 100}%` : 0,
                  }}
                  animate={{ width: `${((paso.n - 1) / 21) * 100}%` }}
                  transition={{ duration: 0.6, ease: EASE, delay: 0.35 }}
                />
              </span>
            </Portada>
          </button>
        </motion.div>
      )}

      {paso && primerDia && (
        <motion.p
          className="mt-2 text-center text-[0.8125rem] leading-snug text-[var(--text-secondary)]"
          {...entrada(2)}
        >
          21 pasos de 3 minutos en 3 etapas: Reconocer, Recuperarte y Recibir. Uno por día.
        </motion.p>
      )}

      {/* Acción principal: pegada a la portada, son un solo bloque */}
      <motion.div className={paso ? "mt-2" : "mt-4"} {...entrada(3)}>
        {paso ? (
          <button
            type="button"
            onClick={() => onAbrirPaso(paso.n)}
            className="btn-3d"
          >
            <span className="play" aria-hidden="true">
              <Play className="size-3.5 fill-current" />
            </span>
            Empezar mis {paso.min} {paso.min === 1 ? "minuto" : "minutos"}
          </button>
        ) : (
          <button type="button" onClick={onSuelta} className="btn-3d">
            <span className="play" aria-hidden="true">
              <Wind className="size-3.5" />
            </span>
            Soltar la carga en 60 segundos
          </button>
        )}
        {paso ? (
          <button
            type="button"
            onClick={onSuelta}
            className={ENLACE + " mx-auto mt-2 flex text-[1rem]"}
          >
            <Wind className="size-4 shrink-0" aria-hidden="true" />
            {animoHoy === "cansada" || animoHoy === "abrumada"
              ? "Hoy basta: suelta en 60 segundos"
              : "O suelta la carga en 60 segundos"}
          </button>
        ) : (
          !hechoHoy && (
            <p className="mt-3 text-center text-[0.8125rem] text-[var(--text-secondary)]">
              Puedes repasar cualquier paso en Mi ruta.
            </p>
          )
        )}
        {!paso && hechoHoy && (
          <button
            type="button"
            onClick={() => onAbrirPaso(hechoHoy.n)}
            className="btn-suave mt-2 text-[1rem]!"
          >
            <BookOpen className="size-4" aria-hidden="true" />
            Volver a leer mi paso de hoy
          </button>
        )}
        {manana && (
          <div className="mt-2 flex items-center gap-3 rounded-[1.25rem] border border-[var(--border-sand)] bg-[var(--surface-2)] px-4 py-3 shadow-[inset_0_2px_6px_rgb(var(--tinta-rgb)/0.08)]">
            <span className="gota" aria-hidden="true">
              <Lock className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.8125rem] font-semibold text-[var(--text-tertiary)]">
                Se abre mañana, sin apuro · Paso {manana.n}
              </span>
              <span className="line-clamp-2 text-[1rem] leading-snug font-bold text-[var(--text-secondary)]">
                {manana.titulo}
              </span>
            </span>
          </div>
        )}
      </motion.div>

      {/* Termómetro: cómo llega hoy */}
      <motion.section
        aria-labelledby="como-llegas"
        className="mt-4 border-t border-[var(--border-sand)] pt-4"
        {...entrada(4)}
      >
        <h2
          id="como-llegas"
          className="text-[1rem] font-bold text-[var(--text-primary)]"
        >
          ¿Cómo te sientes hoy?
        </h2>
        <div
          role="radiogroup"
          aria-labelledby="como-llegas"
          className="mt-2 grid grid-cols-4 gap-2"
        >
          {ANIMOS.map(({ id, texto }) => {
            const Icono = ICONO_ANIMO[id];
            const elegido = animoHoy === id;
            const comoAyer = sugerido === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={elegido}
                aria-describedby={comoAyer ? "como-ayer" : undefined}
                onClick={() => {
                  onAnimo(id);
                  // Atajo: tocar el de ayer lo registra y abre el permiso en un solo gesto.
                  if (comoAyer) onPermiso();
                }}
                className={`tecla-3d min-h-[4.5rem]! justify-start! gap-1! py-2! px-1! text-center text-[0.8125rem]! leading-tight relative`}
              >
                <Icono
                  className={`size-5 ${elegido ? "text-[var(--accent-on-dark)]" : "text-[var(--brand-plum)]"}`}
                  aria-hidden="true"
                />
                <span className="flex min-h-[2lh] items-center">{texto}</span>
                {comoAyer && (
                  <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-[var(--brand-plum)] px-2 text-[0.6875rem] leading-4 font-bold text-[var(--surface)]">
                    Ayer
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p
          aria-live="polite"
          className="mt-2 min-h-5 text-[0.8125rem] text-[var(--text-secondary)]"
        >
          {animoHoy ? (
            GRACIAS[animoHoy]
          ) : animoAyer ? (
            <span id="como-ayer">
              ¿Como ayer? Toca {ANIMOS.find((x) => x.id === animoAyer)?.texto} y
              Lía te da tu permiso.
            </span>
          ) : (
            primerDia
              ? "Elige cómo llegas y Lía te da tu permiso de hoy: una frase para soltar la exigencia."
              : "Elige cómo llegas y Lía te da tu permiso de hoy."
          )}
        </p>
        {(animoHoy || permisoDicho) && (
          <button
            type="button"
            onClick={onPermiso}
            className={ENLACE + " mx-auto mt-1 flex text-[1rem]"}
          >
            Tu permiso de hoy
            {permisoDicho ? (
              <Check
                className="size-4"
                strokeWidth={2.6}
                aria-label="ya lo dijiste"
              />
            ) : (
              <span aria-hidden="true">→</span>
            )}
          </button>
        )}
      </motion.section>
    </div>
  );
}
