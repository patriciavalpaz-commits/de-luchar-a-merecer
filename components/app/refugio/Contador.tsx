'use client';

// Número héroe que cuenta al aparecer (desde 0) y, si cambia, desde el valor anterior.
// Sin animación si se pidió menos movimiento.

import { useEffect, useRef, useState } from 'react';
import { animate, useReducedMotion } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1] as const;

export function Contador({ valor }: { valor: number }) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(0);
  const desde = useRef(0);
  useEffect(() => {
    if (reduce) return;
    const c = animate(desde.current, valor, {
      duration: 0.9,
      ease: EASE,
      onUpdate: (v) => {
        desde.current = v;
        setN(Math.round(v));
      },
    });
    return () => c.stop();
  }, [valor, reduce]);
  return <>{reduce ? valor : n}</>;
}
