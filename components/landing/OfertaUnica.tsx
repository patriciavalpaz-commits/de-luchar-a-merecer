'use client';

// DESVIACIÓN DOCUMENTADA (ESTADO.md): el <Oferta> del kit solo modela suscripción
// anual/mensual. El workbook se vende en PAGO ÚNICO, así que esta sección reutiliza
// las piezas del kit (Hairline, CheckCustom, CtaButton, reveal) con una sola card.
// Mismo id "oferta" para que el sticky CTA siga funcionando.

import { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';
import type { LucideIcon } from 'lucide-react';
import { CheckCustom, CtaButton, FlorMarca, Hairline, IconChip, Kicker, SectionShell, useReveal, VIEWPORT_ONCE } from './ui';
import { MarkedCopy, warnCopy, warnRango } from './MarkedCopy';

/* Conteo animado del precio héroe (baseline 2 de DESIGN-CORE): de 0 a la cifra al entrar en vista. */
function PrecioAnimado({ precio }: { precio: string }) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const enVista = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const cifra = Number(precio.replace(/[^0-9]/g, '')) || 0;
  const prefijo = precio.replace(/[0-9.,]/g, '');
  const [valor, setValor] = useState(reduce ? cifra : 0);
  useEffect(() => {
    if (!enVista || reduce) return;
    const control = animate(0, cifra, { duration: 0.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setValor(Math.round(v)) });
    return () => control.stop();
  }, [enVista, reduce, cifra]);
  return (
    <span ref={ref} aria-label={precio}>
      <span aria-hidden="true">
        {prefijo}
        {valor}
      </span>
    </span>
  );
}

export interface ItemIncluido {
  icon: LucideIcon;
  titulo: string;
  detalle: string;
}

export interface OfertaUnicaProps {
  kicker?: string;
  tituloMarked: string;
  incluye: ItemIncluido[];
  precio: string;
  nota: string;
  descomposicion: string;
  ctaLabel: string;
  ctaHref: string;
  confianza: string[];
  id?: string;
}

export function OfertaUnica({
  kicker = 'LA OFERTA',
  tituloMarked,
  incluye,
  precio,
  nota,
  descomposicion,
  ctaLabel,
  ctaHref,
  confianza,
  id = 'oferta',
}: OfertaUnicaProps) {
  warnCopy('OfertaUnica → título', tituloMarked, 8);
  warnRango('OfertaUnica → incluye', incluye.length, 3, 6);
  const { contenedor, item } = useReveal();

  return (
    <SectionShell id={id} elevacion="base" ariaLabel="Qué incluye y precio">
      <motion.div variants={contenedor} initial="hidden" whileInView="visible" viewport={VIEWPORT_ONCE}>
        <motion.div variants={item} className="mx-auto max-w-2xl text-center">
          <FlorMarca />
          <Kicker>{kicker}</Kicker>
          <h2 className="text-balance text-[32px] font-bold leading-tight text-[var(--text-primary)] [font-family:var(--font-display)] md:text-4xl">
            <MarkedCopy text={tituloMarked} />
          </h2>
        </motion.div>

        <motion.div variants={item} className="mx-auto mt-8 max-w-xl">
          <Hairline emphasis surface="surface" className="shadow-[var(--shadow-2)]">
            <div className="rounded-[var(--radius-card)] p-6 md:p-8">
              <ul className="flex flex-col gap-4">
                {incluye.map((it) => (
                  <li key={it.titulo} className="flex items-start gap-4">
                    <IconChip icon={it.icon} />
                    <div className="min-w-0">
                      <p className="text-[16px] font-semibold leading-snug text-[var(--text-primary)]">{it.titulo}</p>
                      <p className="mt-1 text-sm leading-snug text-[var(--text-secondary)]">{it.detalle}</p>
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-8 border-t border-[var(--border-sand)] pt-6 text-center">
                <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--text-secondary)]">{nota}</p>
                <p className="mt-2 text-[48px] font-bold leading-none tabular-nums text-[var(--text-primary)]">
                  <PrecioAnimado precio={precio} />
                </p>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">{descomposicion}</p>
                <div className="mt-6">
                  {ctaHref.startsWith('http') ? (
                    <CtaButton href={ctaHref} alto={56}>
                      {ctaLabel}
                    </CtaButton>
                  ) : (
                    /* Sin checkout configurado: estado honesto, nunca un botón que no hace nada */
                    <p
                      role="status"
                      className="flex h-14 w-full items-center justify-center rounded-[var(--radius-button)] border border-dashed border-[var(--accent)] px-6 text-base font-semibold text-[var(--accent)]"
                    >
                      Pago disponible muy pronto
                    </p>
                  )}
                </div>
                <ul className="mt-4 flex flex-col items-center gap-2">
                  {confianza.map((c) => (
                    <li key={c} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                      <CheckCustom />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Hairline>
        </motion.div>
      </motion.div>
    </SectionShell>
  );
}
