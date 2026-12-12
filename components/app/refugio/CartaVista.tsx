"use client";

// "Carta para la tú de dentro de 3 meses" — la escribe hoy, queda sellada en un sobre y el
// refugio se la devuelve en su fecha. Es inversión (24): lo que escribe hoy cambia lo que la
// app le dice dentro de 3 meses. Cuatro vistas en la misma capa: escribir · sellada · llegó · mis cartas.

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  ArrowLeft,
  ChevronDown,
  Lock,
  Mail,
  MailOpen,
  PenLine,
} from "lucide-react";
import { Capa } from "./Capa";
import { Lavanda } from "../onboarding/Lavanda";
import { Contador } from "./Contador";
import { claveDia } from "../../medidor/contenido";
import { fechaDeApertura, fechaDeClave, type CartaFutura } from "./datos";

const EASE = [0.16, 1, 0.3, 1] as const;
const LARGO_MIN = 30;
const LARGO_MAX = 1200;
const INICIOS = [
  "Hoy estoy cargando ",
  "Lo que quiero soltar es ",
  "Lo que deseo para ti es ",
];

type Vista = "escribir" | "sellada" | "llego" | "mias";

const mes = (d: Date) => d.toLocaleDateString("es", { month: "long" });
const diaLargo = (d: Date) =>
  d.toLocaleDateString("es", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
const diaCorto = (d: Date) =>
  d.toLocaleDateString("es", { day: "numeric", month: "long" });

function diasEntre(desde: Date, hasta: Date) {
  const a = Date.UTC(desde.getFullYear(), desde.getMonth(), desde.getDate());
  const b = Date.UTC(hasta.getFullYear(), hasta.getMonth(), hasta.getDate());
  return Math.round((b - a) / 86_400_000);
}

/** Entrada escalonada: cada bloque aparece 70 ms después del anterior. */
function useAparece() {
  const reduce = useReducedMotion();
  return (i: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 10 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.4, ease: EASE, delay: i * 0.07 },
        };
}

/** El sobre: solapa durazno, sello ciruela con una "M" de Merecer. `abierto` levanta la solapa. */
export function Sobre({
  abierto = false,
  sellando = false,
  className = "",
}: {
  abierto?: boolean;
  sellando?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <div
      className={`sobre relative aspect-[3/2] w-full ${className}`}
      aria-hidden="true"
    >
      <div className="sobre-fondo absolute inset-0" />
      <motion.div
        className="sobre-solapa absolute inset-x-0 top-0 h-[58%] origin-top"
        initial={false}
        animate={{ rotateX: abierto ? 180 : 0, opacity: abierto ? 0 : 1 }}
        transition={{
          rotateX: { duration: reduce ? 0 : 0.4, ease: EASE },
          // la solapa se desvanece mientras gira: no tapa el título al levantarse
          opacity: { duration: reduce ? 0 : 0.16 },
        }}
        style={{ zIndex: abierto ? 0 : 2 }}
      />
      <div className="sobre-frente absolute inset-px" style={{ zIndex: 1 }} />
      {!abierto && (
        <motion.span
          className="sobre-sello absolute top-[58%] left-1/2 flex aspect-square w-[22%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full font-[family-name:var(--font-script)] leading-none"
          style={{ zIndex: 3 }}
          initial={sellando && !reduce ? { scale: 1.8, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: "spring",
            stiffness: 380,
            damping: 18,
            delay: sellando ? 0.5 : 0,
          }}
        >
          M
        </motion.span>
      )}
    </div>
  );
}

function VistaEscribir({
  hoy,
  borrador,
  corrigiendo,
  leidas,
  onSellar,
  irA,
}: {
  hoy: Date;
  borrador: string;
  /** Está corrigiendo la carta que selló hoy (sigue sellada hasta que vuelva a sellarla). */
  corrigiendo: boolean;
  leidas: number;
  onSellar: (t: string) => void;
  irA: (v: Vista) => void;
}) {
  const aparece = useAparece();
  const [texto, setTexto] = useState(borrador);
  const [aviso, setAviso] = useState<string | null>(null);
  const campo = useRef<HTMLTextAreaElement>(null);
  const abre = fechaDeApertura(hoy);
  const limpio = texto.trim();

  const sellar = () => {
    if (limpio.length < LARGO_MIN) {
      setAviso(
        limpio.length === 0
          ? "Escribe tu carta, o toca uno de los inicios de arriba para empezar."
          : "Escribe un poco más: unas líneas que te quieras decir dentro de 3 meses.",
      );
      campo.current?.focus();
      return;
    }
    onSellar(limpio);
  };

  return (
    <div className="flex flex-col pt-2">
      <motion.h1
        {...aparece(0)}
        className="font-[family-name:var(--font-display)] text-[1.875rem] leading-tight font-bold text-balance text-[var(--text-primary)]"
      >
        {corrigiendo ? (
          <>
            Corrige tu{" "}
            <span className="text-[var(--brand-plum)]">carta de hoy</span>
          </>
        ) : (
          <>
            Escríbele a{" "}
            <span className="whitespace-nowrap">
              la tú de{" "}
              <span className="text-[var(--brand-plum)]">{mes(abre)}</span>
            </span>
          </>
        )}
      </motion.h1>
      {corrigiendo ? (
        <motion.p
          {...aparece(1)}
          className="mt-2 text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]"
        >
          Puedes cambiarla{" "}
          <strong className="font-semibold text-[var(--text-primary)]">
            hasta esta noche
          </strong>
          . Si cierras sin sellar, queda como estaba.
        </motion.p>
      ) : (
        <motion.p
          {...aparece(1)}
          className="mt-2 text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]"
        >
          La guardamos{" "}
          <strong className="font-semibold text-[var(--text-primary)]">
            sellada
          </strong>{" "}
          hasta el{" "}
          <strong className="font-semibold text-[var(--text-primary)]">
            {diaLargo(abre)}
          </strong>
          . Nadie más la lee.
        </motion.p>
      )}

      <motion.div
        {...aparece(2)}
        className="mt-4 flex flex-col gap-2"
        aria-label="Para empezar"
      >
        {INICIOS.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              setTexto((t) => (t.trim() ? `${t.trimEnd()}\n\n${i}` : i));
              setAviso(null);
              campo.current?.focus();
            }}
            className="min-h-11 w-full rounded-full border border-[var(--border-sand)] bg-[var(--surface)] px-4 text-left text-[0.875rem] font-semibold text-[var(--brand-plum)] shadow-[var(--elev-1)] transition-transform duration-100 active:scale-[0.97]"
          >
            {i.trim()}…
          </button>
        ))}
      </motion.div>

      <motion.div
        {...aparece(3)}
        className="permiso-carta relative mt-4 px-4 pt-4 pb-3"
      >
        <label
          htmlFor="mi-carta"
          className="block font-[family-name:var(--font-script)] text-[1.75rem] leading-tight text-[var(--brand-plum)]"
        >
          Querida yo,
        </label>
        <textarea
          id="mi-carta"
          ref={campo}
          rows={5}
          maxLength={LARGO_MAX}
          value={texto}
          placeholder="Cuéntale cómo estás hoy, qué quieres soltar y qué deseas que ya tengas…"
          aria-invalid={!!aviso}
          aria-describedby={aviso ? "mi-carta-aviso" : "mi-carta-cuenta"}
          onChange={(e) => {
            setTexto(e.target.value);
            if (aviso) setAviso(null);
          }}
          className="mt-1 w-full resize-none bg-transparent font-[family-name:var(--font-display)] text-[1.0625rem] leading-relaxed text-[var(--text-primary)] outline-none placeholder:font-[family-name:var(--font-body)] placeholder:text-[0.9375rem] placeholder:italic placeholder:text-[var(--text-tertiary)]"
        />
        <p className="text-right font-[family-name:var(--font-script)] text-[1.5rem] leading-none text-[var(--brand-plum)]">
          Tú, hoy
        </p>
      </motion.div>
      {aviso ? (
        <p
          id="mi-carta-aviso"
          role="alert"
          className="mt-2 mb-6 text-[0.875rem] text-[var(--error)]"
        >
          {aviso}
        </p>
      ) : (
        <p
          id="mi-carta-cuenta"
          className="mt-2 mb-6 text-right text-[0.8125rem] text-[var(--text-tertiary)] tabular-nums"
        >
          {texto.trim().length < LARGO_MIN
            ? `Faltan ${LARGO_MIN - texto.trim().length} letras para sellar`
            : `${texto.length}/${LARGO_MAX}`}
        </p>
      )}
      <button type="button" className="btn-3d" onClick={sellar}>
        <Lock className="size-4" aria-hidden="true" />
        {corrigiendo ? "Sellarla de nuevo" : "Sellar mi carta"}
      </button>
      {!corrigiendo && leidas > 0 && (
        <button
          type="button"
          className="btn-suave mt-2"
          onClick={() => irA("mias")}
        >
          Mis cartas leídas · {leidas}
        </button>
      )}
    </div>
  );
}

function VistaSellada({
  carta,
  hoy,
  recien,
  leidas,
  onCerrar,
  onReabrir,
  irA,
}: {
  carta: CartaFutura;
  hoy: Date;
  recien: boolean;
  leidas: number;
  onCerrar: () => void;
  onReabrir?: () => void;
  irA: (v: Vista) => void;
}) {
  const aparece = useAparece();
  const reduce = useReducedMotion();
  const abre = fechaDeClave(carta.abre);
  const faltan = diasEntre(hoy, abre);
  return (
    <div className="flex flex-1 flex-col pt-2 text-center">
      <div className="flex flex-1 flex-col justify-center">
        <motion.div
          className="mx-auto w-full max-w-[20rem]"
          initial={recien && !reduce ? { y: -16, scale: 0.94 } : false}
          animate={{ y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          <Sobre sellando={recien} />
        </motion.div>
        <motion.h1
          {...aparece(1)}
          className="mt-6 font-[family-name:var(--font-display)] text-[1.875rem] leading-tight font-bold text-[var(--text-primary)]"
        >
          {recien ? "Tu carta quedó sellada" : "Tu carta está sellada"}
        </motion.h1>
        <motion.p
          {...aparece(2)}
          className="mx-auto mt-2 max-w-[19rem] text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]"
        >
          Se abre el{" "}
          <strong className="font-semibold text-[var(--text-primary)]">
            {diaLargo(abre)}
          </strong>
          . Ese día Lía te la entrega al entrar a tu refugio.
        </motion.p>
        <motion.p
          {...aparece(3)}
          className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--lav-soft)] px-4 py-2 text-[0.875rem] font-bold text-[var(--brand-plum)]"
        >
          <Mail className="size-4" aria-hidden="true" />
          {faltan === 1 ? "Falta 1 día" : `Faltan ${faltan} días`}
        </motion.p>
        <motion.p
          {...aparece(4)}
          className="mx-auto mt-3 text-[0.8125rem] text-[var(--text-tertiary)]"
        >
          La escribiste el {diaCorto(fechaDeClave(carta.escrita))}.
        </motion.p>
      </div>

      <div className="flex flex-col gap-2 pt-8">
        <button type="button" className="btn-3d" onClick={onCerrar}>
          Volver a mi refugio
        </button>
        {onReabrir && (
          <button type="button" className="btn-suave" onClick={onReabrir}>
            <PenLine className="size-4" aria-hidden="true" />
            Abrirla y corregir algo
          </button>
        )}
        {leidas > 0 && (
          <button
            type="button"
            className="mx-auto mt-2 min-h-11 px-3 text-[0.875rem] font-semibold text-[var(--text-secondary)] underline decoration-[var(--border-sand)] underline-offset-4 transition-opacity duration-100 active:opacity-70"
            onClick={() => irA("mias")}
          >
            Mis cartas leídas · {leidas}
          </button>
        )}
      </div>
    </div>
  );
}

function VistaLlego({
  carta,
  hoy,
  caminado,
  onLeer,
  onEscribirOtra,
}: {
  carta: CartaFutura;
  hoy: Date;
  caminado: { pasos: number; flores: number };
  onLeer: () => void;
  onEscribirOtra: () => void;
}) {
  const aparece = useAparece();
  const reduce = useReducedMotion();
  const [abierta, setAbierta] = useState(!!carta.leida);
  const [abriendo, setAbriendo] = useState(false);
  const escrita = fechaDeClave(carta.escrita);

  useEffect(() => {
    if (!abriendo) return;
    const t = window.setTimeout(() => setAbierta(true), 420);
    return () => window.clearTimeout(t);
  }, [abriendo]);

  return (
    <div className="flex flex-1 flex-col pt-2">
      {!abierta ? (
        <div className="flex flex-1 flex-col text-center">
          <div className="flex flex-1 flex-col justify-center pb-4">
            <motion.p
              {...aparece(0)}
              className="text-[0.8125rem] font-bold tracking-[0.14em] text-[var(--text-tertiary)] uppercase"
            >
              Llegó tu carta
            </motion.p>
            <motion.h1
              {...aparece(1)}
              className="mt-2 font-[family-name:var(--font-display)] text-[1.875rem] leading-tight font-bold text-balance text-[var(--text-primary)]"
            >
              La tú del{" "}
              <span className="text-[var(--brand-plum)]">
                {diaCorto(escrita)}
              </span>{" "}
              te escribió
            </motion.h1>
            <motion.div
              {...aparece(2)}
              className="mx-auto mt-6 w-full max-w-[20rem]"
            >
              <Sobre abierto={abriendo} />
            </motion.div>
            <motion.p
              {...aparece(3)}
              className="mx-auto mt-6 max-w-[18rem] text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]"
            >
              Hace {diasEntre(escrita, hoy)} días te dejaste estas palabras.
              Léelas con calma.
            </motion.p>
            <motion.div {...aparece(4)} className="mt-8">
              <button
                type="button"
                className="btn-3d"
                data-foco-inicial
                aria-disabled={abriendo}
                onClick={() => {
                  if (abriendo) return;
                  onLeer();
                  if (reduce) setAbierta(true);
                  else setAbriendo(true);
                }}
              >
                <MailOpen className="size-4" aria-hidden="true" />
                Abrir mi carta
              </button>
            </motion.div>
          </div>
        </div>
      ) : (
        <div className="flex flex-1 flex-col">
          <motion.article
            aria-label={`Tu carta del ${diaCorto(escrita)}`}
            className="permiso-carta relative overflow-hidden px-6 pt-6 pb-8"
            initial={reduce ? false : { opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6, ease: EASE }}
          >
            <Lavanda className="pointer-events-none absolute right-2 -bottom-3 h-16 w-10 opacity-45" />
            <p className="text-[0.8125rem] font-bold tracking-[0.12em] text-[var(--text-tertiary)] uppercase">
              {diaLargo(escrita)}
            </p>
            <p className="mt-2 font-[family-name:var(--font-script)] text-[2rem] leading-tight text-[var(--brand-plum)]">
              Querida yo,
            </p>
            <p className="mt-2 font-[family-name:var(--font-display)] text-[1.0625rem] leading-relaxed whitespace-pre-line text-[var(--text-primary)]">
              {carta.texto}
            </p>
            <p className="mt-4 pr-10 text-right font-[family-name:var(--font-script)] text-[1.75rem] leading-none text-[var(--brand-plum)]">
              Tú, el {diaCorto(escrita)}
            </p>
          </motion.article>
          {caminado.pasos + caminado.flores > 0 ? (
            <motion.div {...aparece(3)} className="mt-6 text-center">
              <p className="text-[0.8125rem] font-bold tracking-[0.12em] text-[var(--text-tertiary)] uppercase">
                Desde que la escribiste
              </p>
              <div className="mt-2 flex justify-center gap-8">
                {[
                  {
                    n: caminado.pasos,
                    t: caminado.pasos === 1 ? "paso hecho" : "pasos hechos",
                  },
                  {
                    n: caminado.flores,
                    t:
                      caminado.flores === 1
                        ? "flor en tu muro"
                        : "flores en tu muro",
                  },
                ].map(({ n, t }) => (
                  <p key={t}>
                    <span className="block font-[family-name:var(--font-display)] text-[1.75rem] leading-none font-bold text-[var(--brand-plum)] [font-variant-numeric:lining-nums_tabular-nums]">
                      <Contador valor={n} />
                    </span>
                    <span className="mt-1 block text-[0.8125rem] text-[var(--text-secondary)]">
                      {t}
                    </span>
                  </p>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.p
              {...aparece(3)}
              className="mt-6 text-center text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]"
            >
              Leerte es cuidarte.{" "}
              <strong className="font-semibold text-[var(--brand-plum)]">
                Te lo mereces.
              </strong>
            </motion.p>
          )}
          <div className="mt-auto pt-8">
            <button type="button" className="btn-3d" onClick={onEscribirOtra}>
              <PenLine className="size-4" aria-hidden="true" />
              Escribirle a la tú de {mes(fechaDeApertura(hoy))}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function VistaMias({ cartas }: { cartas: CartaFutura[] }) {
  const aparece = useAparece();
  const [abierta, setAbierta] = useState<string | null>(cartas[0]?.id ?? null);
  return (
    <div className="pt-2">
      <motion.h1
        {...aparece(0)}
        className="font-[family-name:var(--font-display)] text-[1.875rem] leading-tight font-bold text-[var(--text-primary)]"
      >
        Tus cartas leídas
      </motion.h1>
      <motion.p
        {...aparece(1)}
        className="mt-1 text-[0.9375rem] text-[var(--text-secondary)]"
      >
        Lo que te dijiste, cuándo te lo dijiste.
      </motion.p>
      <ul className="mt-4 flex flex-col gap-3">
        {cartas.map((c, i) => {
          const ver = abierta === c.id;
          return (
            <motion.li
              key={c.id}
              {...aparece(i + 2)}
              className="tarjeta-3d overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={ver}
                onClick={() => setAbierta(ver ? null : c.id)}
                className="flex min-h-16 w-full items-center gap-3 p-4 text-left"
              >
                <span className="gota" aria-hidden="true">
                  <MailOpen className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[1rem] font-semibold text-[var(--text-primary)]">
                    Del {diaLargo(fechaDeClave(c.escrita))}
                  </span>
                  <span className="block text-[0.8125rem] text-[var(--text-secondary)]">
                    La abriste el {diaCorto(fechaDeClave(c.leida ?? c.abre))}
                  </span>
                </span>
                <ChevronDown
                  className={`size-5 text-[var(--text-tertiary)] transition-transform duration-200 ${ver ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              {ver && (
                <p className="border-t border-[var(--border-sand)] px-4 pt-3 pb-4 font-[family-name:var(--font-display)] text-[1rem] leading-relaxed whitespace-pre-line text-[var(--text-primary)]">
                  {c.texto}
                </p>
              )}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}

export type AccionesCarta = {
  onSellar: (texto: string) => void;
  /** Reemplaza el texto de la carta sellada hoy (misma id: nunca se borra ni se duplica). */
  onCorregir: (id: string, texto: string) => void;
  onLeer: (id: string) => void;
};

export function CartaVista({
  abierta,
  onCerrar,
  hoy,
  sellada,
  llego,
  leidas,
  caminadoDesde,
  acciones,
}: {
  abierta: boolean;
  onCerrar: () => void;
  hoy: Date;
  sellada?: CartaFutura;
  llego?: CartaFutura;
  leidas: CartaFutura[];
  /** Lo que hizo desde una fecha (AAAA-MM-DD): pasos y flores reales. */
  caminadoDesde: (dia: string) => { pasos: number; flores: number };
  acciones: AccionesCarta;
}) {
  const reduce = useReducedMotion();
  const inicial: Vista = llego ? "llego" : sellada ? "sellada" : "escribir";
  const [vista, setVista] = useState<Vista>(inicial);
  const [corrigiendo, setCorrigiendo] = useState<CartaFutura | null>(null);
  const [desde, setDesde] = useState<Vista>("escribir");
  const [recien, setRecien] = useState(false);
  // La carta que se está leyendo se congela: al marcarla leída deja de "llegar", pero sigue en pantalla.
  const [leyendo, setLeyendo] = useState<CartaFutura | undefined>(llego);

  // Cada vez que se abre la capa, arranca en la vista que corresponde a su estado.
  const [abiertaAntes, setAbiertaAntes] = useState(abierta);
  if (abierta !== abiertaAntes) {
    setAbiertaAntes(abierta);
    if (abierta) {
      setVista(inicial);
      setLeyendo(llego);
      setRecien(false);
      setCorrigiendo(null);
    }
  }

  useEffect(() => {
    if (!recien) return;
    const t = window.setTimeout(() => setRecien(false), 1600);
    return () => window.clearTimeout(t);
  }, [recien]);

  const claveHoy = claveDia(hoy);
  const irA = (v: Vista) => {
    if (v === "mias") setDesde(vista);
    setVista(v);
  };

  return (
    <Capa
      abierta={abierta}
      onCerrar={onCerrar}
      titulo="Carta para la tú de dentro de 3 meses"
      tituloVisible={false}
      izquierda={
        vista === "mias" ? (
          <button
            type="button"
            onClick={() => setVista(desde)}
            className="btn-suave w-auto! justify-start! px-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Volver
          </button>
        ) : vista === "escribir" && corrigiendo ? (
          <button
            type="button"
            onClick={() => {
              setCorrigiendo(null);
              setVista("sellada");
            }}
            className="btn-suave w-auto! justify-start! px-2"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Dejarla como estaba
          </button>
        ) : undefined
      }
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={vista}
          initial={reduce ? false : { opacity: 0, x: 12 }}
          animate={{ opacity: 1, x: 0 }}
          exit={reduce ? undefined : { opacity: 0 }}
          transition={{ duration: 0.25, ease: EASE }}
          className="flex flex-1 flex-col"
        >
          {vista === "escribir" && (
            <VistaEscribir
              key={corrigiendo?.id ?? "nueva"}
              hoy={hoy}
              borrador={corrigiendo?.texto ?? ""}
              corrigiendo={!!corrigiendo}
              leidas={leidas.length}
              irA={irA}
              onSellar={(t) => {
                if (corrigiendo) acciones.onCorregir(corrigiendo.id, t);
                else acciones.onSellar(t);
                setCorrigiendo(null);
                setRecien(true);
                setVista("sellada");
              }}
            />
          )}
          {vista === "sellada" && sellada && (
            <VistaSellada
              carta={sellada}
              hoy={hoy}
              recien={recien}
              leidas={leidas.length}
              onCerrar={onCerrar}
              onReabrir={
                sellada.escrita === claveHoy
                  ? () => {
                      setCorrigiendo(sellada);
                      setVista("escribir");
                    }
                  : undefined
              }
              irA={irA}
            />
          )}
          {vista === "llego" && leyendo && (
            <VistaLlego
              carta={leyendo}
              hoy={hoy}
              caminado={caminadoDesde(leyendo.escrita)}
              onLeer={() => acciones.onLeer(leyendo.id)}
              onEscribirOtra={() => setVista(sellada ? "sellada" : "escribir")}
            />
          )}
          {vista === "mias" && <VistaMias cartas={leidas} />}
        </motion.div>
      </AnimatePresence>
    </Capa>
  );
}
