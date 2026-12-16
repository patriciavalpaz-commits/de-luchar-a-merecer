// Landing del cuaderno — réplica fiel de la referencia de la dueña
// (de-luchar-a-merecer.lovable.app, 2026-12-05). REFERENCIA = CONTRATO (16).
// Únicos cambios a la referencia, por veracidad (61) — anotados en ESTADO.md:
//  · Ruth se presenta como chat con IA (no "psicóloga": no lo es).
//  · Las prácticas duran "de 1 a 3 minutos", como dice el cuaderno real (no 5).
//  · Footer con enlaces reales a las páginas legales.

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import {
  Bed,
  BookOpen,
  Check,
  Feather,
  Flower2,
  Hand,
  Heart,
  Hourglass,
  Leaf,
  Mail,
  MessageCircle,
  MessageCircleHeart,
  Moon,
  PenLine,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
} from "lucide-react";
import { AudioLia } from "./AudioLia";
import { Carrusel } from "./Carrusel";
import { ComoTeSientes, Preguntas } from "./Interactivos";
import {
  BarraFija,
  MarcaHeroCta,
  PrecioQueCuenta,
  Revelar,
  RevelarLi,
} from "./Movimiento";

const CTA_HREF = process.env.NEXT_PUBLIC_HOTMART_CHECKOUT_URL ?? "#oferta";
const RUTH_URL = "https://ruth-tu-companera-de-fe.lovable.app/";

function Cta({
  children,
  href = CTA_HREF,
  oro = false,
}: {
  children: ReactNode;
  href?: string;
  oro?: boolean;
}) {
  return (
    <a
      href={href}
      className={`inline-flex min-h-14 w-full max-w-sm items-center justify-center rounded-full px-8 py-4 font-bold shadow-(--l-shadow-soft) transition [touch-action:manipulation] hover:scale-[1.02] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 motion-reduce:transition-none ${
        oro
          ? "bg-(image:--l-gradient-gold) text-(--l-accent-fg) focus-visible:outline-(--l-primary-fg)"
          : "bg-(--l-primary) text-(--l-primary-fg) focus-visible:outline-(--l-primary)"
      }`}
    >
      {children}
    </a>
  );
}

function Kicker({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={`text-xs font-bold tracking-[0.2em] text-(--l-gold-text) uppercase ${className}`}
    >
      {children}
    </p>
  );
}

// Opiniones REALES de clientas del cuaderno (dic-2026), publicadas con su permiso y solo con
// nombre e inicial. Texto literal; solo se corrigieron acentos. En la de Juana se omitió con […]
// la palabra "esta app" (habla del cuaderno). Estrellas SOLO donde la clienta las dio.
const OPINIONES = [
  {
    nombre: "Fabiana P.",
    texto: "Me encantó muchísimo sus colores, y la secuencia súper práctica. Me gusta leer y los audios muy buenos.",
    estrellas: 0,
  },
  {
    nombre: "Yessenia P.",
    texto: "Me gustó mucho, sinceramente, me encantó.",
    estrellas: 5,
  },
  {
    nombre: "Juana H.",
    texto: "Yo soy muy susceptible, pero […] sinceramente me tocó. Solo puedo decir gracias.",
    estrellas: 0,
  },
];

const DOLORES = [
  { icon: Hand, texto: "¿Dices «yo lo hago» aunque ya no puedas más?" },
  { icon: Bed, texto: "¿Cuando por fin descansas, llega la culpa?" },
  { icon: MessageCircle, texto: "¿Pedir ayuda te hace sentir que molestas?" },
  { icon: Moon, texto: "¿De noche sientes un nudo en el estómago?" },
  { icon: Hourglass, texto: "¿Siempre te dejas para después?" },
];

const R = [
  {
    n: "01",
    t: "Reconocer",
    d: "Ves todo lo que cargas y desde cuándo lo cargas.",
  },
  {
    n: "02",
    t: "Recuperarte",
    d: "Descansas sin culpa y aprendes a decir «no puedo».",
  },
  {
    n: "03",
    t: "Recibir",
    d: "Pides, aceptas ayuda y te dejas cuidar sin deber nada.",
  },
];

const FRASES = [
  {
    src: "frase-sobrevivir",
    w: 764,
    h: 498,
    alt: "¿cuánto tiempo más vas a sobrevivir en lugar de vivir?",
  },
  {
    src: "frase-cuiden",
    w: 504,
    h: 506,
    alt: "he sido tan fuerte por tanto tiempo que a veces olvido que yo también necesito que me cuiden",
  },
  {
    src: "frase-todavia-no-llega",
    w: 600,
    h: 661,
    alt: "hay días en los que siento que he luchado tanto y aun así la vida que deseo todavía no llega",
  },
  {
    src: "frase-merezco-paz",
    w: 504,
    h: 506,
    alt: "he luchado mucho, llorado en silencio y seguido adelante; hoy elijo creer que también merezco paz",
  },
  {
    src: "frase-historia-cambia",
    w: 762,
    h: 506,
    alt: "sé lo que es esforzarme y darlo todo, pero también sé que mi historia puede cambiar",
  },
  {
    src: "frase-recibir",
    w: 599,
    h: 661,
    alt: "estoy cansada de solo sobrevivir, hoy elijo dejar de resistir y comenzar a recibir cosas buenas",
  },
  {
    src: "frase-vida-merezco",
    w: 752,
    h: 506,
    alt: "no quiero seguir luchando solo por salir adelante, quiero empezar a recibir la vida que merezco",
  },
  {
    src: "frase-cosas-bonitas",
    w: 399,
    h: 640,
    alt: "después de tantas tormentas hoy vuelvo a creer, también me toca vivir cosas bonitas",
  },
];

const POR_DENTRO = [
  {
    k: "Tu recorrido",
    t: "21 pasos, a tu ritmo",
    items: [
      "Reconocer · Lo que cargo",
      "Recuperarte · Descansar sin culpa",
      "Recibir · Dejarme cuidar",
    ],
    nota: "Un paso al día, sin agotarte más.",
  },
  {
    k: "Lo que trabajas",
    t: "Cambias de capítulo",
    items: [
      "Recuperar la calma en medio del ruido",
      "Soltar la carga de poder con todo",
      "Recibir sin sentirte en deuda",
    ],
    nota: "Desde un respiro hasta mejores oportunidades.",
  },
  {
    k: "Cada día",
    t: "Prácticas suaves y reales",
    items: [
      "Una reflexión corta",
      "Una práctica de 1 a 3 minutos",
      "Un espacio para escribir",
    ],
    nota: "Caben en tu día, aunque estés cansada.",
  },
  {
    k: "Al final",
    t: "Confianza en ti misma",
    items: [
      "Dejas de conformarte",
      "Pones límites sin culpa",
      "Te crees merecedora",
    ],
    nota: "Tu historia no termina en la lucha.",
  },
];

const BENEFICIOS = [
  { icon: Sun, t: "Recupera la calma en medio del ruido" },
  { icon: Feather, t: "Suelta la carga sin culpa por descansar" },
  { icon: Sparkles, t: "Aprende a recibir sin sentirte en deuda" },
  { icon: Heart, t: "Construye confianza real en ti misma" },
  { icon: Leaf, t: "Prácticas suaves que caben en tu día" },
];

const INCLUYE = [
  {
    icon: BookOpen,
    t: "Cuaderno De Luchar a Merecer",
    d: "21 pasos con las 3 R: Reconocer, Recuperarte y Recibir.",
  },
  {
    icon: PenLine,
    t: "Espacios para escribir tu cambio",
    d: "Cada paso termina con una práctica fácil de soltar y recibir.",
  },
  {
    icon: Mail,
    t: "Bono 1 · Cartas para mi nueva versión",
    d: "Escríbele hoy a la mujer que serás en 21 pasos.",
  },
  {
    icon: MessageCircleHeart,
    t: "Bono 2 · Frases para pedir y decir no sin culpa",
    d: "Más de 50 frases listas para la familia, la pareja, el trabajo y el dinero.",
  },
  {
    icon: Flower2,
    t: "Bono 3 · Mi Medidor de Merecer",
    d: "Tu app de bolsillo para celebrar cada día lo que sí hiciste por ti.",
  },
];

const FAQ = [
  {
    pregunta: "No tengo tiempo, ¿esto es para mí?",
    respuesta:
      "Cada práctica dura de 1 a 3 minutos. Si un día no puedes, no pierdes nada: retomas donde quedaste, sin culpa.",
  },
  {
    pregunta: "¿Ponerme primero no es egoísta?",
    respuesta:
      "No. Cuidarte es lo que te permite seguir cuidando sin romperte. Recibir no te quita nada a nadie.",
  },
  {
    pregunta: "Ya probé cosas así y no me funcionaron.",
    respuesta:
      "Aquí no hay presión ni «manifestar» como otra tarea. Son pasos suaves pensados para mujeres agotadas. Y si no es para ti, tienes 7 días de garantía.",
  },
  {
    pregunta: "¿Cómo lo recibo y es seguro pagar?",
    respuesta:
      "El pago es seguro con Hotmart y recibes el acceso al instante en tu correo. Lo lees en tu celular o lo imprimes.",
  },
  {
    pregunta: "¿Reemplaza a la terapia?",
    respuesta:
      "No. Es un acompañamiento de autocuidado. Si estás pasando por algo difícil, busca también apoyo profesional.",
  },
];

function Marca({ className = "" }: { className?: string }) {
  return (
    <span className={`l-serif text-lg ${className}`}>
      De Luchar a{" "}
      <span className="l-script text-2xl text-(--l-primary)">Merecer</span>
    </span>
  );
}

export function Landing() {
  return (
    <div className="landing-ref min-h-dvh">
      <main>
        {/* ── HERO ── */}
        <header className="absolute inset-x-0 top-0 z-10 mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Marca />
          <a
            href={CTA_HREF}
            className="hidden rounded-full bg-(--l-primary) px-5 py-2 text-sm font-bold text-(--l-primary-fg) sm:inline-block"
          >
            Quiero mi cuaderno
          </a>
        </header>
        <section className="relative">
          <div className="relative h-[52vh] min-h-80 overflow-hidden md:h-[70vh]">
            <Image
              src="/img/landing/hero.webp"
              alt="Mujer en un campo de lavanda al atardecer"
              fill
              priority
              sizes="100vw"
              className="object-cover object-[center_25%]"
            />
            <div className="absolute inset-0 bg-(image:--l-hero-fade)" />
            <p className="l-script absolute inset-x-0 bottom-6 text-center text-3xl text-(--l-primary) md:text-4xl">
              Ya no sobrevivo, ahora recibo
            </p>
          </div>
          <div className="mx-auto max-w-3xl px-6 pb-16 text-center">
            <h1 className="l-serif text-4xl leading-tight font-bold md:text-6xl">
              Deja de{" "}
              <span className="text-(--l-gold-display)">poder con todo</span> y
              empieza a recibir
            </h1>
            <p className="mt-4 text-lg text-(--l-muted-fg)">
              21 pasos con{" "}
              <strong className="text-(--l-fg)">las 3 R de Lía</strong> para
              descansar sin culpa.
            </p>
            <div className="mt-8 flex justify-center">
              <Cta>Quiero soltar la carga</Cta>
            </div>
            <p className="mt-3 text-sm text-(--l-muted-fg)">
              Pago único de $12 · Garantía de 7 días · Acceso inmediato
            </p>
            <MarcaHeroCta />
          </div>
        </section>

        {/* ── ESCUCHA A LÍA ── */}
        <section className="px-6 py-12" aria-label="Escucha a Lía">
          <Revelar>
            <AudioLia />
          </Revelar>
        </section>

        {/* ── ESTÁS CANSADA ── */}
        <section className="bg-(--l-secondary) px-6 py-16">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="l-serif text-3xl font-bold md:text-4xl">
              Estás cansada, <em className="text-(--l-primary)">¿verdad?</em>
            </h2>
            <p className="mt-4 text-lg text-(--l-muted-fg)">
              De dar tanto. De ser siempre fuerte. De sostenerlo todo. De sentir
              que hagas lo que hagas nunca es suficiente.
            </p>
            <ComoTeSientes />
          </div>
        </section>

        {/* ── ¿TE SUENA? ── */}
        <section className="mx-auto max-w-3xl px-6 py-16">
          <h2 className="l-serif text-3xl font-bold md:text-4xl">¿Te suena?</h2>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {DOLORES.map(({ icon: Icono, texto }, i) => (
              <RevelarLi
                key={texto}
                retraso={i * 0.07}
                className="flex items-center gap-4 rounded-2xl bg-(--l-muted) p-4"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-(--l-border) bg-(--l-card) text-(--l-gold)">
                  <Icono className="size-5" aria-hidden="true" />
                </span>
                <span className="font-semibold">{texto}</span>
              </RevelarLi>
            ))}
          </ul>
          <div className="mt-10 grid items-center gap-8 md:grid-cols-[1.35fr_1fr]">
            <div className="space-y-4 text-lg">
              <p>
                Ser «la fuerte» empezó como una armadura. Con los años, se
                volvió <strong>una cárcel</strong>.
              </p>
              <p>
                Te enseñaron a aguantar, a resolver, a ponerte al final de la
                fila y a agradecer incluso cuando estabas rota por dentro. Si te
                quejas, sientes que decepcionas. Si pides ayuda, sientes que
                molestas.
              </p>
              <p>
                Y cuando vives desde el agotamiento, intentar «manifestar» se
                siente como otra tarea más pesada. Otro año así no es aguantar:
                es{" "}
                <strong className="text-(--l-gold-text)">
                  dejar tu vida en pausa
                </strong>
                .
              </p>
            </div>
            <Image
              src="/img/landing/frase-estas-cansada.webp"
              alt="Tarjeta: estás cansada, ¿verdad? De dar tanto, de ser siempre fuerte, de sostenerlo todo, de sentir que no es suficiente"
              width={508}
              height={518}
              sizes="300px"
              className="mx-auto w-full max-w-[18.75rem] rounded-3xl shadow-(--l-shadow-soft)"
            />
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-(--l-muted) p-5">
              <Kicker>Hoy</Kicker>
              <p className="mt-2">
                Sostienes a todos, y nadie te sostiene a ti.
              </p>
            </div>
            <div className="rounded-2xl bg-(--l-muted) p-5">
              <Kicker>En un año, si nada cambia</Kicker>
              <p className="mt-2">
                La misma carga, con un año menos de vida propia.
              </p>
            </div>
          </div>
        </section>

        {/* ── EL MECANISMO ── */}
        <section className="bg-(--l-muted) px-6 py-16">
          <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-2">
            <div>
              <Kicker>El mecanismo</Kicker>
              <h2 className="l-serif mt-2 text-3xl font-bold md:text-4xl">
                De luchar a{" "}
                <span className="text-(--l-gold-display)">merecer</span>, paso a
                paso
              </h2>
              <span className="mt-4 inline-block rounded-full border border-(--l-border) bg-(--l-card) px-4 py-1 text-sm font-semibold text-(--l-gold-text)">
                Las 3 R de Lía
              </span>
              <p className="mt-4 text-lg">
                No te falta fuerza, te falta permiso. Tú no necesitas más
                presión: <strong>necesitas paz, soltar el peso</strong> y volver
                a creerte merecedora de tranquilidad, estabilidad y amor.
              </p>
              <div className="mt-6 space-y-3">
                <div className="rounded-2xl bg-(--l-card) p-5">
                  <Kicker>Antes</Kicker>
                  <p className="mt-1">
                    «No te preocupes, yo lo hago», aunque ya no puedas.
                  </p>
                </div>
                <div className="rounded-2xl bg-(--l-card) p-5">
                  <Kicker>Después</Kicker>
                  <p className="mt-1 font-semibold">
                    «Hoy no puedo, ¿me ayudas?», y el mundo no se cae.
                  </p>
                </div>
              </div>
            </div>
            <ol className="space-y-6 self-center">
              {R.map((r, i) => (
                <RevelarLi key={r.n} retraso={i * 0.07} className="flex gap-4">
                  <span className="l-serif flex size-12 shrink-0 items-center justify-center rounded-full bg-(--l-card) font-bold text-(--l-gold-text) shadow-(--l-shadow-sm)">
                    {r.n}
                  </span>
                  <div>
                    <h3 className="l-serif text-xl font-semibold">{r.t}</h3>
                    <p className="text-(--l-muted-fg)">{r.d}</p>
                  </div>
                </RevelarLi>
              ))}
            </ol>
          </div>
        </section>

        {/* ── FRASES ── */}
        <section className="bg-(--l-secondary) px-6 pt-16 pb-28 md:pb-16">
          <div className="mx-auto max-w-6xl">
            <div className="text-center">
              <Kicker>Para tu día</Kicker>
              <h2 className="l-serif mt-2 text-3xl font-bold md:text-4xl">
                Frases que son tuyas,{" "}
                <span className="text-(--l-gold-display)">
                  aunque nadie te las diga
                </span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-(--l-muted-fg)">
                Léelas despacio. Si alguna te aprieta el pecho, ahí está tu
                punto de partida.
              </p>
            </div>
            <Carrusel
              className="mt-10 flex snap-x snap-mandatory items-center gap-5 overflow-x-auto pb-4"
              ariaLabel="Frases para tu día (usa las flechas para ver más)"
            >
              {FRASES.map((f) => (
                <Image
                  key={f.src}
                  src={`/img/landing/${f.src}.webp`}
                  alt={`Tarjeta: ${f.alt}`}
                  width={f.w}
                  height={f.h}
                  sizes="(min-width: 768px) 400px, 76vw"
                  className="h-auto w-[76vw] max-w-[20rem] shrink-0 snap-center rounded-2xl object-contain shadow-(--l-shadow-soft) md:h-72 md:w-auto md:max-w-none"
                />
              ))}
            </Carrusel>
            <p className="mt-2 text-center text-sm text-(--l-muted-fg)">
              Desliza para leerlas todas →
            </p>
          </div>
        </section>

        {/* ── POR DENTRO ── */}
        <section className="py-16">
          <div className="px-6 text-center">
            <Kicker>Por dentro</Kicker>
            <h2 className="l-serif mt-2 text-3xl font-bold md:text-4xl">
              Así es tu cuaderno{" "}
              <span className="text-(--l-gold-display)">por dentro</span>
            </h2>
          </div>
          <Carrusel
            className="mx-auto mt-10 flex max-w-6xl snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-4"
            ariaLabel="El cuaderno por dentro (usa las flechas para ver más)"
          >
            {POR_DENTRO.map((c) => (
              <article
                key={c.k}
                className="w-72 shrink-0 snap-center rounded-3xl border border-(--l-border) bg-(--l-card) p-6 shadow-(--l-shadow-soft)"
              >
                <Kicker>{c.k}</Kicker>
                <h3 className="l-serif mt-2 text-xl font-semibold">{c.t}</h3>
                <ul className="mt-4 space-y-3">
                  {c.items.map((it, i) => (
                    <li key={it} className="flex items-center gap-3 text-sm">
                      <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-(--l-muted) text-xs font-bold text-(--l-gold-text)">
                        {i + 1}
                      </span>
                      {it}
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-(--l-muted-fg) italic">
                  {c.nota}
                </p>
              </article>
            ))}
          </Carrusel>
          <p className="mt-2 text-center text-sm text-(--l-muted-fg)">
            Desliza para ver más →
          </p>

          <div className="mx-auto mt-10 grid max-w-4xl items-center gap-8 px-6 md:grid-cols-[1fr_1.4fr]">
            <Image
              src="/img/landing/escribir-cuaderno.webp"
              alt="Mujer escribiendo en el cuaderno De Luchar a Merecer junto a una taza"
              width={400}
              height={640}
              sizes="260px"
              className="mx-auto w-full max-w-[16.25rem] rounded-3xl shadow-(--l-shadow-soft)"
            />
            <div>
              <Kicker>Cómo se usa</Kicker>
              <h3 className="l-serif mt-2 text-2xl font-semibold">
                Un cuaderno que se abre, no una tarea más
              </h3>
              <p className="mt-3 text-(--l-muted-fg)">
                Cada paso trae una reflexión corta, una práctica de 1 a 3
                minutos y un espacio para escribir. Lo abres en el celular o lo
                imprimes, y lo dejas abierto en la mesa sin que te quite tiempo.
              </p>
            </div>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl gap-4 px-6 sm:grid-cols-2 lg:grid-cols-5">
            {BENEFICIOS.map(({ icon: Icono, t }) => (
              <div
                key={t}
                className="rounded-2xl bg-(--l-secondary) p-4 text-center text-sm font-semibold"
              >
                <Icono
                  className="mx-auto mb-2 size-6 text-(--l-primary)"
                  aria-hidden="true"
                />
                {t}
              </div>
            ))}
          </div>
          <div className="mt-10 flex justify-center px-6">
            <Cta>Quiero soltar la carga</Cta>
          </div>
        </section>

        {/* ── OPINIONES REALES ── */}
        <section className="bg-(--l-secondary) px-6 py-16" aria-labelledby="t-opiniones">
          <div className="text-center">
            <Kicker>Lo que dicen</Kicker>
            <h2 id="t-opiniones" className="l-serif mt-2 text-3xl font-bold md:text-4xl">
              Mujeres que ya{" "}
              <span className="text-(--l-gold-display)">empezaron su cuaderno</span>
            </h2>
          </div>
          <ul className="mx-auto mt-10 grid max-w-5xl gap-4 md:grid-cols-3">
            {OPINIONES.map((o, i) => (
              <RevelarLi key={o.nombre} retraso={i * 0.08}>
                <figure
                  className={`flex h-full flex-col rounded-3xl border p-6 shadow-(--l-shadow-soft) ${
                    i === 1
                      ? "border-transparent [background:var(--l-hairline-oro)]"
                      : "border-(--l-border) bg-(--l-card)"
                  }`}
                >
                  <span className="flex size-10 items-center justify-center rounded-full bg-(--l-muted) text-(--l-gold-text)">
                    <Quote className="size-5" aria-hidden="true" />
                  </span>
                  {o.estrellas > 0 && (
                    <p className="mt-4 flex gap-1 text-(--l-gold)" aria-label={`${o.estrellas} de 5 estrellas`}>
                      {Array.from({ length: o.estrellas }, (_, k) => (
                        <Star key={k} className="size-4 fill-current" aria-hidden="true" />
                      ))}
                    </p>
                  )}
                  <blockquote className="l-serif mt-4 flex-1 text-lg leading-relaxed">
                    «{o.texto}»
                  </blockquote>
                  <figcaption className="mt-4 text-sm">
                    <span className="font-bold">{o.nombre}</span>
                    <span className="text-(--l-muted-fg)"> · clienta del cuaderno</span>
                  </figcaption>
                </figure>
              </RevelarLi>
            ))}
          </ul>
          <p className="mt-6 text-center text-xs text-(--l-muted-fg)">
            Opiniones reales, compartidas con su permiso.
          </p>
        </section>

        {/* ── LA OFERTA ── */}
        <section id="oferta" className="scroll-mt-4 bg-(--l-muted) px-6 py-16">
          <div className="text-center">
            <Kicker>La oferta</Kicker>
            <h2 className="l-serif mt-2 text-3xl font-bold md:text-4xl">
              Todo para empezar hoy por{" "}
              <span className="text-(--l-gold-display)">$12</span>
            </h2>
          </div>
          <Revelar>
            <div className="mx-auto mt-8 grid max-w-4xl items-center gap-8 rounded-3xl border border-transparent [background:var(--l-hairline-oro)] p-6 shadow-(--l-shadow-soft) md:grid-cols-[1fr_1.2fr] md:p-10">
              <Image
                src="/img/landing/cover.webp"
                alt="Portada De Luchar a Merecer"
                width={800}
                height={800}
                sizes="320px"
                className="mx-auto w-full max-w-xs rounded-full"
              />
              <div>
                <ul className="space-y-4">
                  {INCLUYE.map(({ icon: Icono, t, d }) => (
                    <li key={t} className="flex gap-4">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-(--l-muted) text-(--l-gold)">
                        <Icono className="size-5" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="font-semibold">{t}</p>
                        <p className="text-sm text-(--l-muted-fg)">{d}</p>
                      </div>
                    </li>
                  ))}
                </ul>
                <div className="mt-6 border-t border-(--l-border) pt-6 text-center">
                  <p className="text-xs tracking-widest text-(--l-muted-fg) uppercase">
                    Pago único · USD
                  </p>
                  <PrecioQueCuenta
                    valor={12}
                    className="l-serif text-6xl font-bold"
                  />
                  <p className="text-sm text-(--l-muted-fg)">
                    Lo que cuesta un par de cafés: menos de $0.60 por paso.
                  </p>
                  <div data-oculta-barra className="mt-5 flex justify-center">
                    <Cta>Quiero mi cuaderno hoy</Cta>
                  </div>
                  <ul className="mt-4 space-y-1 text-sm text-(--l-muted-fg)">
                    {[
                      "Acceso inmediato a tu correo",
                      "Pago seguro con Hotmart",
                      "Úsalo en el celular o imprímelo",
                      "Garantía del Primer Respiro: 7 días",
                    ].map((t) => (
                      <li
                        key={t}
                        className="flex items-center justify-center gap-2"
                      >
                        <Check
                          className="size-4 text-(--l-gold-text)"
                          aria-hidden="true"
                        />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </Revelar>

          {/* Bono 3: Mi Medidor de Merecer (app de bolsillo) */}
          <Revelar>
            <div className="mx-auto mt-8 grid max-w-4xl items-center gap-8 rounded-3xl border border-transparent [background:var(--l-hairline-oro)] p-6 shadow-(--l-shadow-soft) md:grid-cols-[minmax(0,1.2fr)_auto] md:p-10">
              <div className="min-w-0">
                <span className="inline-block rounded-full bg-(--l-gold) px-4 py-1 text-xs font-bold tracking-wide text-(--l-fg) uppercase">
                  Bono 3 · Mi Medidor de Merecer
                </span>
                <h3 className="l-serif mt-4 text-2xl font-bold md:text-3xl">
                  Celebra <span className="text-(--l-gold-display)">sin culpa</span> lo
                  que sí hiciste hoy
                </h3>
                <p className="mt-3">
                  Una app para tu celular: marcas tus <strong>pequeños logros</strong>{" "}
                  del día, tu medidor se llena y Lía celebra contigo.
                </p>
                <ul className="mt-5 space-y-3">
                  {[
                    "Toma menos de un minuto al día",
                    "Ves tu semana y tus días seguidos",
                    "Se instala en tu celular, sin registrarte",
                    "Tus logros se quedan solo contigo",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-3">
                      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-(--l-muted) text-(--l-gold-text)">
                        <Check className="size-4" aria-hidden="true" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <p className="mt-5 font-semibold">
                  Incluida en tus <span className="text-(--l-gold-text)">$12</span>, sin costo extra
                </p>
                <p className="mt-1 text-sm text-(--l-muted-fg)">
                  Recibes el enlace junto con tu cuaderno.
                </p>
              </div>
              <div className="l-flota order-first mx-auto w-60 shrink-0 rounded-[2.5rem] bg-(--l-fg) p-2 shadow-(--l-shadow-soft) md:order-none">
                <Image
                  src="/img/landing/medidor-celular.webp"
                  alt="Pantalla de Mi Medidor de Merecer con 3 de 5 logros del día marcados y un mensaje de Lía"
                  width={720}
                  height={1560}
                  sizes="224px"
                  className="w-full rounded-[2rem]"
                />
              </div>
            </div>
          </Revelar>

          {/* Súper bono: Ruth (chat con IA, gratis) */}
          <div className="relative mx-auto mt-8 max-w-4xl overflow-hidden rounded-3xl bg-(image:--l-gradient-dusk) p-6 text-(--l-primary-fg) shadow-(--l-shadow-soft) md:p-10">
            <div className="flex items-center gap-4">
              <Image
                src="/img/landing/ruth.webp"
                alt="Ruth, tu compañera de fe, sonriendo junto a una Biblia y una taza de té"
                width={480}
                height={480}
                sizes="80px"
                className="size-20 shrink-0 rounded-full border-2 border-(--l-gold) object-cover shadow-(--l-shadow-soft)"
              />
              <span className="inline-block rounded-full bg-(--l-gold) px-4 py-1 text-xs font-bold tracking-wide whitespace-nowrap text-(--l-fg) uppercase">
                Súper bono de regalo
              </span>
            </div>
            <div className="mt-4 grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
              <div className="min-w-0">
                <h3 className="l-serif text-2xl font-bold md:text-3xl">
                  Ruth, tu compañera de fe, contigo cuando la necesites 🕊
                </h3>
                <p className="mt-3 opacity-90">
                  Junto con tu cuaderno recibes acceso gratis a Ruth, un chat con
                  inteligencia artificial con quien puedes hablar en cualquier
                  momento del día. Cuéntale cómo te sientes, desahógate sin
                  juicio y recibe palabras de calma y fe para seguir tus 21
                  pasos.
                </p>
                <p className="mt-2 text-sm opacity-80">
                  Ruth no es una psicóloga ni reemplaza la ayuda profesional.
                </p>
              </div>
              <a
                href={RUTH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 shrink-0 items-center justify-center rounded-full bg-(--l-primary-fg) px-6 py-3 text-center font-bold text-(--l-primary) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--l-primary-fg)"
              >
                Conocer a Ruth
              </a>
            </div>
          </div>
        </section>

        {/* ── GARANTÍA ── */}
        <section className="px-6 py-16">
          <Revelar className="mx-auto max-w-2xl">
            <div className="rounded-3xl border border-(--l-border) bg-(--l-card) p-8 text-center">
              <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-(--l-muted) text-(--l-gold)">
                <ShieldCheck className="size-8" aria-hidden="true" />
              </span>
              <h2 className="l-serif mt-4 text-3xl font-bold text-(--l-gold-display)">
                La Garantía del Primer Respiro
              </h2>
              <p className="mt-4 text-lg">
                Haz los primeros pasos. Si en 7 días sientes que no es para ti,
                pides el reembolso y <strong>te devolvemos todo</strong>. Sin
                preguntas.
              </p>
              <p className="mt-3 text-sm text-(--l-muted-fg)">
                Respaldada por la garantía Hotmart de 7 días.
              </p>
            </div>
          </Revelar>
        </section>

        {/* ── PREGUNTAS ── */}
        <section className="bg-(--l-muted) px-6 py-16">
          <div className="mx-auto max-w-3xl">
            <Kicker>Preguntas</Kicker>
            <h2 className="l-serif mt-2 text-3xl font-bold md:text-4xl">
              Lo que quizá te estés preguntando
            </h2>
            <Preguntas items={FAQ} />
          </div>
        </section>

        {/* ── CIERRE ── */}
        <section className="bg-(image:--l-gradient-dusk) px-6 py-20 text-center text-(--l-primary-fg)">
          <Image
            src="/img/landing/capitulo-nuevo.webp"
            alt="Mujer mirando el amanecer desde la montaña"
            width={504}
            height={518}
            sizes="192px"
            className="mx-auto mb-8 w-48 rounded-2xl border border-(--l-gold-border) shadow-(--l-shadow-soft)"
          />
          <h2 className="l-serif mx-auto max-w-2xl text-4xl font-bold md:text-5xl">
            Esta vez, <span className="text-(--l-gold)">te toca recibir</span> a
            ti
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-lg opacity-90">
            Tu historia no termina en la lucha. También hay un capítulo donde
            recibes, sanas y floreces.
          </p>
          <div className="mt-8 flex justify-center">
            <Cta oro>Quiero soltar la carga</Cta>
          </div>
          <p className="mt-3 text-sm opacity-80">
            Pago único de $12 · Garantía de 7 días
          </p>
          <blockquote className="mx-auto mt-10 max-w-xl border-l-2 border-(--l-gold) pl-5 text-left italic opacity-90">
            PD: Descarga De Luchar a Merecer hoy mismo y empieza a darte la paz
            que llevas tanto tiempo regalándole a los demás. Hoy es tuyo por
            $12, con 7 días de garantía.
          </blockquote>
          <div className="mt-8 flex items-center justify-center gap-4">
            <Image
              src="/img/landing/hero.webp"
              alt="Lía"
              width={64}
              height={64}
              sizes="64px"
              className="size-16 rounded-full border-2 border-(--l-gold) object-cover object-top"
            />
            <span className="l-script text-4xl text-(--l-gold)">
              Con cariño, Lía
            </span>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-6 py-10 pb-28 text-sm text-(--l-muted-fg) md:pb-10">
        <p>
          <Marca className="text-(--l-fg)" />
        </p>
        <nav aria-label="Páginas legales" className="mt-2">
          <Link
            href="/privacidad"
            className="underline-offset-4 hover:underline"
          >
            Privacidad
          </Link>
          {" · "}
          <Link href="/terminos" className="underline-offset-4 hover:underline">
            Términos y condiciones
          </Link>
          {" · "}
          <Link
            href="/reembolsos"
            className="underline-offset-4 hover:underline"
          >
            Reembolsos
          </Link>
        </nav>
        <p className="mt-2">
          ¿Dudas? Escríbenos a{" "}
          <a href="mailto:delucharamerecer@gmail.com" className="underline underline-offset-4">
            delucharamerecer@gmail.com
          </a>
        </p>
        <p className="mt-2">© 2026 De Luchar a Merecer</p>
      </footer>

      <BarraFija href={CTA_HREF}>Quiero soltar la carga · $12</BarraFija>
    </div>
  );
}
