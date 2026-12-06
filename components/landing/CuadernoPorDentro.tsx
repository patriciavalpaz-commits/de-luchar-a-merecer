'use client';

// DESVIACIÓN DOCUMENTADA (ESTADO.md): <AppPorDentro> del kit muestra marcos de
// celular para apps; el producto aquí es un cuaderno (PDF), así que se muestran
// HOJAS con el diseño y textos reales del cuaderno (muestra del Paso 2 incluida).
// Mismas reglas del kit: scroll-snap, dots tocables, CTA mid-page con el mismo verbo.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { QrCode } from 'lucide-react';
import { ReproductorLia } from '@/components/audio/ReproductorLia';
import { CtaButton, Kicker, SectionShell, useReveal, VIEWPORT_ONCE } from './ui';
import { MarkedCopy } from './MarkedCopy';

interface Hoja {
  label: string;
  contenido: ReactNode;
}

function Linea() {
  return <span aria-hidden="true" className="mt-2 block h-px w-full bg-[var(--border-sand)]" />;
}

const HOJAS: Hoja[] = [
  {
    label: 'Tu mapa de las 3 R',
    contenido: (
      <>
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Tu recorrido</p>
        <p className="mt-2 text-xl font-bold leading-tight [font-family:var(--font-display)]">21 pasos, a tu ritmo</p>
        <ol className="mt-4 flex flex-col gap-3">
          {[
            ['1', 'Reconocer', 'Lo que cargo'],
            ['2', 'Recuperarte', 'Descansar sin culpa'],
            ['3', 'Recibir', 'Dejarme cuidar'],
          ].map(([n, t, d]) => (
            <li key={n} className="flex items-center gap-3">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--chip-bg)] text-sm font-bold text-[var(--accent)]">
                {n}
              </span>
              <span>
                <span className="block text-sm font-semibold">{t}</span>
                <span className="block text-xs text-[var(--text-secondary)]">{d}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="mt-4 text-xs leading-relaxed text-[var(--text-secondary)]">No necesitas saberlo todo para empezar.</p>
      </>
    ),
  },
  {
    label: 'Una muestra del Paso 2',
    contenido: (
      <>
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Paso 2</p>
        <p className="mt-2 text-lg font-bold leading-tight [font-family:var(--font-display)]">La trampa de ser la fuerte</p>
        <p className="mt-3 text-xs leading-relaxed text-[var(--text-secondary)]">
          La gente aplaude lo fuerte que eres, pero nadie ve el nudo en tu estómago cuando llega la noche.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
          Si te quiebras, sientes que decepcionas. Si pides ayuda, sientes que molestas.
        </p>
        <p className="mt-3 rounded-[var(--radius-card)] bg-[var(--chip-bg)] p-3 text-xs leading-relaxed">
          <span className="font-semibold">Micro-práctica:</span> elige UNA cosa que cargas por costumbre y déjala en pausa dos horas.
        </p>
      </>
    ),
  },
  {
    label: 'Escucha a Lía en cada etapa',
    contenido: (
      <>
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Antes de empezar</p>
        {/* Muestra REAL de la voz de Lía (22 s): se escucha aquí mismo, antes de comprar. */}
        <div className="mt-3 rounded-[var(--radius-card)] border border-[var(--border-sand)] bg-[var(--chip-bg)] p-4">
          <ReproductorLia src="/audio/lia-muestra.mp3" titulo="Escucha a Lía" duracion={23} />
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            «Este cuaderno no te va a pedir más fuerza. Te va a enseñar a soltarla.»
          </p>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <QrCode size={40} color="var(--text-primary)" aria-hidden="true" />
          <p className="text-xs text-[var(--text-secondary)]">En tu cuaderno: escanea el código y escucha a Lía</p>
        </div>
      </>
    ),
  },
  {
    label: 'Tu prueba de que puedes soltar',
    contenido: (
      <>
        <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">Escríbelo aquí</p>
        <p className="mt-3 text-sm font-semibold">¿Qué dejaste en pausa?</p>
        <Linea />
        <Linea />
        <p className="mt-4 text-sm font-semibold">Al final del día: ¿se cayó el mundo?</p>
        <Linea />
        <Linea />
        <p className="mt-4 text-sm font-semibold">Hoy recibí…</p>
        <Linea />
        <p className="mt-4 text-2xl text-[var(--brand-plum)] [font-family:var(--font-script)]">— Lía</p>
      </>
    ),
  },
];

export function CuadernoPorDentro({
  tituloMarked,
  ctaLabel,
  ctaHref,
}: {
  tituloMarked: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  const reduce = useReducedMotion();
  const { contenedor, item } = useReveal();
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const hojaRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activo, setActivo] = useState(0);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            const idx = hojaRefs.current.indexOf(e.target as HTMLDivElement);
            if (idx >= 0) setActivo(idx);
          }
        }
      },
      { root: scroller, threshold: 0.6 }
    );
    for (const h of hojaRefs.current) if (h) io.observe(h);
    return () => io.disconnect();
  }, []);

  const irA = (i: number): void => {
    hojaRefs.current[i]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
  };

  return (
    <SectionShell elevacion="elevada" ariaLabel="El cuaderno por dentro">
      <motion.div variants={contenedor} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
        <motion.div variants={item} className="mx-auto max-w-2xl text-center">
          <Kicker>POR DENTRO</Kicker>
          <h2 className="text-balance text-[32px] font-bold leading-tight text-[var(--text-primary)] [font-family:var(--font-display)] md:text-4xl">
            <MarkedCopy text={tituloMarked} />
          </h2>
        </motion.div>

        <motion.div variants={item} className="mt-8">
          <div
            ref={scrollerRef}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-[max(20px,calc(50%-128px))] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {HOJAS.map((h, i) => (
              <div key={h.label} className="shrink-0 snap-center">
                <div
                  ref={(el) => {
                    hojaRefs.current[i] = el;
                  }}
                  className="aspect-[3/4] w-64 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border-sand)] bg-[var(--bg)] p-6 text-[var(--text-primary)] shadow-[var(--shadow-2)]"
                >
                  {h.contenido}
                </div>
                <p className="mt-3 text-center text-sm text-[var(--text-secondary)]">{h.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-2 flex justify-center" role="group" aria-label="Elegir hoja">
            {HOJAS.map((h, i) => (
              <button
                key={h.label}
                type="button"
                onClick={() => irA(i)}
                aria-label={`Ver hoja ${i + 1}: ${h.label}`}
                aria-current={activo === i}
                className="flex size-11 items-center justify-center [touch-action:manipulation]"
              >
                <span
                  aria-hidden="true"
                  className={`block size-2 rounded-full transition-colors duration-200 ${
                    activo === i ? 'bg-[var(--accent)]' : 'bg-[var(--border-sand)]'
                  }`}
                />
              </button>
            ))}
          </div>
        </motion.div>

        <motion.div variants={item} className="mt-8 flex justify-center">
          <CtaButton href={ctaHref}>{ctaLabel}</CtaButton>
        </motion.div>
      </motion.div>
    </SectionShell>
  );
}
