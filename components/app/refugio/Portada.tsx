'use client';

// PORTADA — la ilustración de Lía bañada en luz de atardecer, con cintas de luz dorada que la
// rodean y destellos (el lenguaje visual de "escucha y recibe"). Se usa en el paso de hoy,
// en los audios de Lía y en las miniaturas de la ruta. El contenido (títulos, botones) va encima.

import Image from 'next/image';
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import type { EtapaId } from './pasos';

/** Audios de Lía por etapa: Lía con audífonos, en el gesto que va con el ánimo del camino. */
const ILUSTRACIONES: Record<EtapaId, { src: string; foco: string }[]> = {
  1: [
    { src: '/img/lia-aud-escucha.webp', foco: '50% 12%' },
    { src: '/img/lia-aud-recibe.webp', foco: '40% 16%' },
  ],
  2: [
    { src: '/img/lia-aud-respira.webp', foco: '50% 12%' },
    { src: '/img/lia-aud-descansa.webp', foco: '40% 22%' },
  ],
  3: [
    { src: '/img/lia-aud-suelta.webp', foco: '50% 10%' },
    { src: '/img/lia-aud-camina.webp', foco: '50% 6%' },
  ],
};

// Para las miniaturas y portadas de los 21 pasos: 5 ilustraciones × encuadres distintos,
// de modo que dos pasos seguidos nunca se ven iguales.
// (el retrato de primer plano no va: recortado en portada solo muestra medio rostro)
const TODAS = [
  '/img/lia-ventana.webp',
  '/img/lia-aud-escucha.webp',
  '/img/lia-esperanza.webp',
  '/img/lia-aud-recibe.webp',
  '/img/lia-respira.webp',
  '/img/lia-aud-respira.webp',
  '/img/lia-hero.webp',
  '/img/lia-aud-descansa.webp',
  '/img/lia-libre.webp',
  '/img/lia-aud-suelta.webp',
  '/img/lia-aud-camina.webp',
];
const ENCUADRES = ['50% 22%', '30% 30%', '72% 26%', '50% 48%'];

export function ilustracionDePaso(n: number, etapa: EtapaId) {
  // Cada etapa arranca en una ilustración que va con su ánimo.
  const inicio = etapa === 1 ? 0 : etapa === 2 ? 4 : 8;
  const i = (inicio + (n - 1) * 2) % TODAS.length;
  return { src: TODAS[i], foco: ENCUADRES[Math.floor((n - 1) / TODAS.length) % ENCUADRES.length] };
}

/** Portada del audio de la etapa; `evitar` = la ilustración que ya está en pantalla. */
export function ilustracionDeEtapa(etapa: EtapaId, evitar?: string) {
  return ILUSTRACIONES[etapa].find((i) => i.src !== evitar) ?? ILUSTRACIONES[etapa][0];
}

// La portada grande pide figura entera con horizonte (el primer plano queda para miniaturas).
const PAISAJES = [
  { src: '/img/lia-aud-respira.webp', foco: '50% 12%' },
  { src: '/img/lia-aud-camina.webp', foco: '50% 6%' },
  { src: '/img/lia-aud-suelta.webp', foco: '50% 10%' },
  { src: '/img/lia-aud-descansa.webp', foco: '40% 22%' },
];

export function portadaGrandeDePaso(n: number) {
  return PAISAJES[n % PAISAJES.length];
}

// Destellos fijos (posiciones en % de la portada).
// Solo en el cielo y en los bordes: nunca sobre el rostro.
const DESTELLOS = [
  { x: 10, y: 14, r: 1.6, d: 0 },
  { x: 30, y: 8, r: 1.3, d: 1.4 },
  { x: 70, y: 10, r: 1.8, d: 0.6 },
  { x: 90, y: 20, r: 2, d: 1.8 },
  { x: 6, y: 44, r: 1.4, d: 2.2 },
  { x: 93, y: 52, r: 1.5, d: 0.9 },
];

/** Cintas de luz dorada que envuelven a Lía (SVG que se estira con la portada). */
/**
 * Cintas de luz que bordean a la figura (la firma de la referencia).
 * SVG sin estirar (slice, anclado arriba): las curvas conservan su forma en cualquier portada.
 * Viven en la mitad superior y a los lados: nunca cruzan el rostro ni el título.
 */
type Cinta = { d: string; w: number; t: number };
type JuegoDeCintas = { viewBox: string; cintas: Cinta[]; brillos: { x: number; y: number; r: number }[] };

// Cada lado es una CINTA TORCIDA: un trazo principal y uno secundario que se cruzan dos veces,
// con brillos sentados sobre el trazo (como la referencia), nunca dos líneas paralelas.
const JUEGOS: Record<'amplia' | 'compacta', JuegoDeCintas> = {
  amplia: {
    viewBox: '0 0 400 260',
    cintas: [
      { d: 'M-12 168 C 34 150, 62 118, 70 80 S 66 18, 30 -14', w: 1.8, t: 0 },
      { d: 'M-12 128 C 30 168, 74 128, 64 90 S 40 34, 46 -14', w: 1, t: 0.3 },
      { d: 'M412 160 C 366 144, 338 112, 330 76 S 336 16, 372 -14', w: 1.8, t: 0.45 },
      { d: 'M412 122 C 370 160, 326 122, 336 86 S 360 32, 354 -14', w: 1, t: 0.75 },
    ],
    brillos: [
      { x: 43, y: 131, r: 3.4 },
      { x: 70, y: 80, r: 2.4 },
      { x: 66, y: 31, r: 2.8 },
      { x: 357, y: 125, r: 3 },
      { x: 330, y: 76, r: 2.6 },
      { x: 334, y: 29, r: 3.2 },
    ],
  },
  // Para la ilustración chica de Hoy: una sola cinta que sube por la derecha y arquea sobre la cabeza.
  compacta: {
    viewBox: '0 0 200 100',
    cintas: [
      { d: 'M204 98 C 178 74, 182 40, 156 22 S 96 -2, 64 8', w: 1.6, t: 0 },
      { d: 'M204 80 C 170 92, 168 46, 150 30 S 110 2, 76 -2', w: 0.9, t: 0.3 },
    ],
    brillos: [
      { x: 172, y: 56, r: 2.6 },
      { x: 120, y: 8, r: 2.2 },
    ],
  },
};

function CintasDeLuz({ id, animar, juego }: { id: string; animar: boolean; juego: 'amplia' | 'compacta' }) {
  const { viewBox, cintas, brillos } = JUEGOS[juego];
  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio="xMidYMin slice"
      className={`portada-cintas pointer-events-none absolute inset-0 h-full w-full ${juego === 'amplia' ? 'portada-cintas-amplia' : ''}`}
      aria-hidden="true"
      data-portada={id}
    >
      {cintas.map((c, i) => (
        <g key={i}>
          {/* halo ancho y luminoso */}
          <motion.path
            d={c.d}
            fill="none"
            stroke="var(--sunset)"
            strokeWidth={c.w * 9}
            strokeLinecap="round"
            opacity={0.6}
            className="portada-cinta-halo"
            initial={animar ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 + c.t }}
          />
          {/* núcleo dorado */}
          <motion.path
            d={c.d}
            fill="none"
            stroke="var(--accent-on-dark)"
            strokeWidth={c.w}
            strokeLinecap="round"
            initial={animar ? { pathLength: 0 } : false}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.2 + c.t }}
          />
        </g>
      ))}
      {brillos.map((b, i) => (
        <g key={`b${i}`} className="portada-brillo" style={{ animationDelay: `${1.4 + i * 0.35}s` }}>
          <circle cx={b.x} cy={b.y} r={b.r * 2.2} fill="var(--sunset)" opacity={0.45} className="portada-cinta-halo" />
          <path
            d={`M${b.x} ${b.y - b.r * 2} Q${b.x} ${b.y} ${b.x + b.r * 2} ${b.y} Q${b.x} ${b.y} ${b.x} ${b.y + b.r * 2} Q${b.x} ${b.y} ${b.x - b.r * 2} ${b.y} Q${b.x} ${b.y} ${b.x} ${b.y - b.r * 2}Z`}
            fill="var(--surface)"
          />
        </g>
      ))}
    </svg>
  );
}

export function Portada({
  id,
  src,
  foco,
  className = '',
  cintas = true,
  juego = 'amplia',
  oscuro = 'fuerte',
  prioridad = false,
  tamanos = '(max-width: 448px) 100vw, 448px',
  children,
}: {
  /** Único en la pantalla (para los gradientes del SVG). */
  id: string;
  src: string;
  foco: string;
  className?: string;
  cintas?: boolean;
  /** 'compacta' para ilustraciones chicas sin texto encima (la tarjeta de Hoy). */
  juego?: 'amplia' | 'compacta';
  /** Cuánto se oscurece abajo para leer el texto encima. */
  oscuro?: 'fuerte' | 'suave' | 'nada';
  prioridad?: boolean;
  tamanos?: string;
  children?: ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <div className={`portada relative overflow-hidden ${className}`}>
      <Image src={src} alt="" fill sizes={tamanos} priority={prioridad} className="object-cover" style={{ objectPosition: foco }} />
      {/* Atardecer: tiñe la ilustración del mismo durazno de la marca */}
      <div className="portada-atardecer pointer-events-none absolute inset-0" aria-hidden="true" />
      {cintas && juego === 'amplia' && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {DESTELLOS.map((d, i) => (
            <span
              key={i}
              className="portada-destello absolute rounded-full"
              style={{
                left: `${d.x}%`,
                top: `${d.y}%`,
                width: `${d.r * 3}px`,
                height: `${d.r * 3}px`,
                animationDelay: `${d.d}s`,
              }}
            />
          ))}
        </div>
      )}
      {oscuro !== 'nada' && (
        <div className={`pointer-events-none absolute inset-0 ${oscuro === 'fuerte' ? 'portada-velo' : 'portada-velo-suave'}`} aria-hidden="true" />
      )}
      {cintas && <CintasDeLuz id={id} animar={!reduce} juego={juego} />}
      {children}
    </div>
  );
}
