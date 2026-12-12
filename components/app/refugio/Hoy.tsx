"use client";

// HOY — la carta de Lía (lo que contó antes cambia lo de hoy) + cómo llega + su paso del día.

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
import { Contador } from "./Contador";
import { Portada, portadaGrandeDePaso } from "./Portada";
import { Lavanda } from "../onboarding/Lavanda";
import {
  ANIMOS,
  nombreVisible,
  type AnimoId,
  type Respuestas,
} from "../onboarding/contenido";
import { claveDia, fechaLarga } from "../../medidor/contenido";
import { Sobre } from "./CartaVista";
import {
  cartaDeHoy,
  cuantosHechos,
  ETAPAS,
  flores,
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
  tranquila: "Mañana cuidamos esa calma.",
  cansada: "Mañana te pido aún menos.",
  abrumada: "Mañana vamos más despacio.",
  esperanza: "Mañana la regamos juntas.",
};

const EASE = [0.16, 1, 0.3, 1] as const;

export function Hoy({
  datos,
  hoy,
  respuestas,
  onAnimo,
  onAbrirPaso,
  onSuelta,
  irA,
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
  irA: (v: "ruta" | "muro") => void;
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
  const hechos = cuantosHechos(datos);
  const nFlores = flores(datos);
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
          <h1 className="truncate font-[family-name:var(--font-display)] text-[1.5rem] leading-tight font-bold text-[var(--text-primary)]">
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
            <span className="block font-[family-name:var(--font-display)] text-[1.0625rem] leading-snug font-bold text-[var(--text-primary)]">
              Llegó tu carta
            </span>
            <span className="block text-[0.8125rem] text-balance text-[var(--text-secondary)]">La tú de hace 3 meses te escribió</span>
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
        className="tarjeta-3d relative mt-4 overflow-hidden px-6 pt-4 pb-3"
        {...entrada(1)}
      >
        <Lavanda className="pointer-events-none absolute -right-1 -bottom-2 h-16 w-10 opacity-40" />
        <p className="font-[family-name:var(--font-script)] text-[1.75rem] leading-tight text-[var(--brand-plum)]">
          {tieneNombre ? `Querida ${nombre},` : "Querida mía,"}
        </p>
        <p className="mt-1 font-[family-name:var(--font-display)] text-[1.0625rem] leading-normal text-[var(--text-primary)]">
          {carta.cuerpo}{" "}
          <strong className="font-bold text-[var(--accent)]">
            {carta.resalta}
          </strong>
          {carta.cierre ? ` ${carta.cierre}` : "."}
        </p>
        <p className="pr-8 text-right font-[family-name:var(--font-script)] text-[1.75rem] leading-none text-[var(--brand-plum)]">
          Lía
        </p>
      </motion.article>

      {/* Termómetro: cómo llega hoy */}
      <motion.section
        aria-labelledby="como-llegas"
        className="mt-4"
        {...entrada(2)}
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
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={elegido}
                onClick={() => onAnimo(id)}
                className="tecla-3d min-h-[4.5rem]! justify-start! gap-1! py-2! px-1! text-center text-[0.8125rem]! leading-tight"
              >
                <Icono
                  className={`size-5 ${elegido ? "text-[var(--accent-on-dark)]" : "text-[var(--lav)]"}`}
                  aria-hidden="true"
                />
                <span className="flex min-h-[2lh] items-center">{texto}</span>
              </button>
            );
          })}
        </div>
        <p
          aria-live="polite"
          className="mt-2 min-h-5 text-[0.8125rem] text-[var(--text-secondary)]"
        >
          {animoHoy ? GRACIAS[animoHoy] : "Tu respuesta elige"}{" "}
          <button
            type="button"
            onClick={onPermiso}
            className="-my-3 inline-flex min-h-11 items-center gap-1 font-semibold whitespace-nowrap text-[var(--brand-plum)] underline underline-offset-4 transition-opacity duration-100 active:opacity-70"
          >
            {animoHoy ? "Tu permiso de hoy" : "tu permiso de hoy"}
            {permisoDicho ? (
              <Check
                className="size-3.5"
                strokeWidth={2.6}
                aria-label="ya lo dijiste"
              />
            ) : (
              <span aria-hidden="true">→</span>
            )}
          </button>
        </p>
      </motion.section>

      {/* Atajos a Mi muro y Mi ruta: misma estructura (etiqueta · número · detalle) */}
      <motion.div className="mt-4 grid grid-cols-2 gap-3" {...entrada(3)}>
        {[
          {
            id: "muro" as const,
            etiqueta: "Mi muro",
            valor: nFlores,
            unidad: nFlores === 1 ? "flor" : "flores",
            vacio: "Tu primera flor nace hoy",
            detalle: (
              <span className="flex h-6 items-end gap-1" aria-hidden="true">
                {nFlores > 0 ? (
                  Array.from({ length: Math.min(6, nFlores) }, (_, i) => (
                    <Lavanda
                      key={i}
                      crece={!reduce}
                      retraso={0.3 + i * 0.06}
                      className="h-6 w-3"
                    />
                  ))
                ) : (
                  <Lavanda className="h-6 w-3 opacity-40" />
                )}
              </span>
            ),
          },
          {
            id: "ruta" as const,
            etiqueta: "Mi ruta",
            valor: hechos,
            unidad: "de 21 pasos",
            vacio: "Empiezas hoy con el paso 1",
            detalle: (
              <span className="flex h-6 items-center" aria-hidden="true">
                <span className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-2)] shadow-[inset_0_1px_2px_rgb(var(--tinta-rgb)/0.15)]">
                  <motion.span
                    className="block h-full rounded-full bg-[linear-gradient(90deg,var(--lav),var(--brand-plum))]"
                    initial={{ width: reduce ? `${(hechos / 21) * 100}%` : 0 }}
                    animate={{ width: `${(hechos / 21) * 100}%` }}
                    transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
                  />
                </span>
              </span>
            ),
          },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => irA(t.id)}
            className="tarjeta-3d flex flex-col gap-1 px-4 py-3 text-left transition-transform duration-100 active:translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)]"
          >
            <span className="flex w-full items-center justify-between text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
              {t.etiqueta}
              <ChevronRight className="size-4" aria-hidden="true" />
            </span>
            {t.valor > 0 ? (
              <span className="text-[0.875rem] text-[var(--text-secondary)]">
                <strong className="font-[family-name:var(--font-display)] text-[1.25rem] text-[var(--brand-plum)] tabular-nums">
                  <Contador valor={t.valor} />
                </strong>{" "}
                {t.unidad}
              </span>
            ) : (
              <span className="text-[0.875rem] leading-snug font-semibold text-[var(--brand-plum)]">
                {t.vacio}
              </span>
            )}
            {t.detalle}
          </button>
        ))}
      </motion.div>

      {/* El paso de hoy: portada ilustrada. Tocarla abre el paso, igual que el botón de abajo
          (que es su equivalente accesible: por eso la portada no recibe foco ni se anuncia). */}
      {paso && (
        <motion.div className="mt-3" {...entrada(4)}>
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            onClick={() => onAbrirPaso(paso.n)}
            className="block w-full text-left transition-transform duration-100 active:scale-[0.99]"
          >
            <div className="relative h-[5.75rem] overflow-hidden rounded-[1.25rem] bg-[linear-gradient(120deg,var(--plum-deep),var(--brand-plum))]">
              {/* La ilustración vive a la derecha (el rostro nunca queda bajo el texto) */}
              <div className="absolute inset-y-0 right-0 w-[56%]">
                <Portada
                  id="hoy-paso"
                  src={portadaGrandeDePaso(paso.n).src}
                  foco={portadaGrandeDePaso(paso.n).foco}
                  oscuro="nada"
                  juego="compacta"
                  tamanos="220px"
                  className="h-full w-full"
                />
              </div>
              <span
                className="portada-velo-lado pointer-events-none absolute inset-y-0 right-0 w-[56%]"
                aria-hidden="true"
              />
              <span className="absolute inset-y-0 left-0 flex w-[62%] flex-col justify-center px-4">
                <span className="sobre-portada block text-[0.8125rem] font-semibold opacity-90">
                  Paso {paso.n} · {etapa?.nombre}
                </span>
                <span className="sobre-portada line-clamp-2 font-[family-name:var(--font-display)] text-[1.125rem] leading-snug font-bold">
                  {paso.titulo}
                </span>
              </span>
            </div>
          </button>
        </motion.div>
      )}

      {/* Acción principal: pegada a la portada, son un solo bloque */}
      <motion.div className={paso ? 'mt-2' : 'mt-4'} {...entrada(5)}>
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
            className="btn-suave mt-2 text-[1rem]!"
          >
            <Wind className="size-4" aria-hidden="true" />O suelta la carga en
            60 segundos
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
    </div>
  );
}
