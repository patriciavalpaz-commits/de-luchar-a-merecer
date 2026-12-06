'use client';

import { motion, useReducedMotion } from 'motion/react';

// Ramita de lavanda: el dispositivo propio de la marca (FICHA-ARTE). `crece` la dibuja
// desde el tallo hacia arriba (celebración suave: "una flor que se abre, no confeti").
const BOTONES = [
  { cx: 10, cy: 4, rx: 2.6, ry: 3.6, rot: 0, claro: false },
  { cx: 7, cy: 10, rx: 2.8, ry: 3.8, rot: -18, claro: false },
  { cx: 13, cy: 10, rx: 2.8, ry: 3.8, rot: 18, claro: true },
  { cx: 7, cy: 17, rx: 2.8, ry: 3.8, rot: -18, claro: true },
  { cx: 13, cy: 17, rx: 2.8, ry: 3.8, rot: 18, claro: false },
  { cx: 7.5, cy: 24, rx: 2.4, ry: 3.4, rot: -18, claro: false },
  { cx: 12.5, cy: 24, rx: 2.4, ry: 3.4, rot: 18, claro: true },
];

export function Lavanda({
  className = '',
  crece = false,
  retraso = 0,
}: {
  className?: string;
  crece?: boolean;
  retraso?: number;
}) {
  const reduce = useReducedMotion();
  const animar = crece && !reduce;
  return (
    <svg viewBox="0 0 20 60" className={className} aria-hidden="true">
      <motion.path
        d="M10 60 C10 44 10 30 10 14"
        stroke="var(--olive)"
        strokeWidth={1.6}
        fill="none"
        strokeLinecap="round"
        initial={animar ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, delay: retraso, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.path
        d="M10 46 C6 42 4 40 3 36"
        stroke="var(--olive)"
        strokeWidth={1.4}
        fill="none"
        strokeLinecap="round"
        initial={animar ? { pathLength: 0 } : false}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.4, delay: retraso + 0.35, ease: [0.16, 1, 0.3, 1] }}
      />
      {BOTONES.map((b, i) => (
        <motion.ellipse
          key={i}
          cx={b.cx}
          cy={b.cy}
          rx={b.rx}
          ry={b.ry}
          transform={b.rot ? `rotate(${b.rot} ${b.cx} ${b.cy})` : undefined}
          fill={b.claro ? 'color-mix(in oklab, var(--lav) 78%, var(--surface))' : 'var(--lav)'}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          initial={animar ? { scale: 0, opacity: 0 } : false}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18, delay: retraso + 0.5 + (BOTONES.length - i) * 0.06 }}
        />
      ))}
    </svg>
  );
}
