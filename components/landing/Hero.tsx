'use client';

// KIT DE LANDING — §1 HERO (blueprint: 55 §1), adaptado a la marca:
// el retrato de Lía entra PRIMERO en mobile, a sangre y fundido en el atardecer
// lavanda→durazno del tablero de marca; en desktop, dos columnas (texto | Lía).
// Se mantienen las reglas del kit: H1 bold con acento vía copy marcado ·
// subtítulo con tope de 14 palabras · CTA vivo ≥52px · franja de prueba social
// SOLO con datos reales · fade simple del texto (el LCP manda).

import type { ReactNode } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'motion/react';
import { Camera } from 'lucide-react';
import { CtaButton } from './ui';
import { MarkedCopy, truncarMarcado, warnCopy } from './MarkedCopy';

export interface HeroProps {
  appName: string;
  /** Logo real del proyecto; sin él, marca mínima con el acento. */
  logo?: ReactNode;
  loginHref?: string;
  loginLabel?: string;
  /** Copy MARCADO de docs/copy/landing.md — máx 8-10 palabras, 1-3 en [acento]. */
  h1Marked: string;
  /** Copy MARCADO — máx 14 palabras (52): el kit trunca y avisa si excede. */
  subtitleMarked: string;
  /** 1ª persona + beneficio — nunca "Registrarse". */
  ctaLabel: string;
  /** Destino según el MODELO de 02C: checkout Hotmart (M1) u /onboarding (M2). */
  ctaHref: string;
  /** Franja bajo el CTA (posición FIJA de 19 §1). Día 1 sin números: la garantía. */
  socialProof?: ReactNode;
  /** Imagen principal. Sin visual → placeholder honesto (55 §1.3). */
  visual?: ReactNode;
  visualPlaceholderSugerencia?: string;
  /** Frase de marca en script sobre el H1 (FICHA-ARTE: dispositivo Great Vibes). */
  tagline?: string;
  id?: string;
}

export function Hero({
  appName,
  logo,
  loginHref,
  loginLabel = 'Entrar',
  h1Marked,
  subtitleMarked,
  ctaLabel,
  ctaHref,
  socialProof,
  visual,
  visualPlaceholderSugerencia = 'retrato de la protagonista de la marca',
  tagline,
  id = 'hero',
}: HeroProps) {
  warnCopy('Hero → h1', h1Marked, 10);
  warnCopy('Hero → subtítulo', subtitleMarked, 14);
  const subtitulo = truncarMarcado(subtitleMarked, 14);
  const reduce = useReducedMotion();

  return (
    <section id={id} className="relative isolate overflow-hidden">
      {/* Fondo con profundidad: atardecer lavanda→durazno fundido al crema base */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            'radial-gradient(520px 360px at 85% 8%, color-mix(in oklab, var(--sunset) 70%, transparent) 0%, transparent 65%), ' +
            'radial-gradient(640px 420px at 0% 0%, color-mix(in oklab, var(--accent-2) 38%, transparent) 0%, transparent 65%), ' +
            'linear-gradient(180deg, color-mix(in oklab, var(--accent-2) 22%, var(--bg)) 0%, color-mix(in oklab, var(--sunset) 30%, var(--bg)) 45%, var(--bg) 85%)',
        }}
      />

      <div className="mx-auto w-full max-w-6xl px-5">
        <header className="relative z-10 flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-[16px] font-semibold text-[var(--text-primary)]">
            {logo ?? <span aria-hidden="true" className="size-6 rounded-[8px] bg-[var(--accent)]" />}
            {appName}
          </Link>
          {loginHref && (
            <a href={loginHref} className="px-2 py-3 text-sm font-medium text-[var(--text-tertiary)]">
              {loginLabel}
            </a>
          )}
        </header>

        <div className="flex flex-col md:grid md:grid-cols-2 md:items-center md:gap-12 md:pb-16">
          {/* Visual: en mobile va primero y a sangre; se funde en el fondo, sin marco */}
          <motion.div
            initial={{ opacity: 0, scale: reduce ? 1 : 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="-mx-5 md:order-2 md:mx-0"
            style={{
              WebkitMaskImage: 'linear-gradient(180deg, transparent 0%, black 10%, black 62%, transparent 100%)',
              maskImage: 'linear-gradient(180deg, transparent 0%, black 10%, black 62%, transparent 100%)',
            }}
          >
            {visual ?? (
              <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 border-2 border-dashed border-[color-mix(in_oklab,var(--text-tertiary)_45%,transparent)] px-8">
                <Camera size={20} color="var(--text-secondary)" aria-hidden="true" />
                <p className="max-w-xs text-center text-sm font-medium leading-snug text-[var(--text-secondary)]">
                  Sugerencia: {visualPlaceholderSugerencia}
                </p>
              </div>
            )}
          </motion.div>

          {/* Texto visible desde el HTML del servidor: el LCP no espera a JS */}
          <div
            className="relative -mt-12 flex flex-col items-center pb-12 text-center md:order-1 md:mt-0 md:items-start md:pb-0 md:text-left"
          >
            {tagline && (
              <p className="mb-2 text-[2rem] leading-none text-[var(--brand-plum)] [font-family:var(--font-script)] md:text-[2.5rem]">
                {tagline}
              </p>
            )}
            <h1 className="text-balance text-[2.5rem] font-bold leading-[1.08] tracking-[-0.01em] text-[var(--text-primary)] [font-family:var(--font-display)] md:text-[3.5rem]">
              <MarkedCopy text={h1Marked} />
            </h1>

            <p className="mt-4 max-w-xl text-[1.0625rem] leading-relaxed text-[var(--text-secondary)] md:text-lg">
              <MarkedCopy text={subtitulo} />
            </p>

            <div className="mt-6 w-full sm:w-auto">
              <CtaButton href={ctaHref}>{ctaLabel}</CtaButton>
            </div>

            {socialProof && <div className="mt-3 text-[0.8125rem] text-[var(--text-secondary)]">{socialProof}</div>}
          </div>
        </div>
      </div>
    </section>
  );
}
