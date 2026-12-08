'use client';

// Movimiento de la landing (sin cambiar el diseño de la referencia):
// entrada suave al hacer scroll, precio que cuenta y barra fija que aparece
// solo cuando el botón del inicio ya no se ve. Todo respeta prefers-reduced-motion.

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useInView, useReducedMotion } from 'motion/react';

const EASE = [0.16, 1, 0.3, 1] as const;

export function Revelar({ children, className = '', retraso = 0 }: { children: ReactNode; className?: string; retraso?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: EASE, delay: retraso }}
    >
      {children}
    </motion.div>
  );
}

export function RevelarLi({ children, className = '', retraso = 0 }: { children: ReactNode; className?: string; retraso?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.li
      className={className}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.5, ease: EASE, delay: retraso }}
    >
      {children}
    </motion.li>
  );
}

export function PrecioQueCuenta({ valor, className = '' }: { valor: number; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const visto = useInView(ref, { once: true, amount: 0.6 });
  const reduce = useReducedMotion();
  const [n, setN] = useState(valor);

  useEffect(() => {
    if (!visto || reduce) return;
    const ctrl = animate(0, valor, { duration: 0.6, ease: EASE, onUpdate: (v) => setN(Math.round(v)) });
    return () => ctrl.stop();
  }, [visto, reduce, valor]);

  return (
    <p ref={ref} className={className} aria-label={`$${valor}`}>
      <span aria-hidden="true">${n}</span>
    </p>
  );
}

/** Ancla invisible que se pone justo después del botón principal del inicio. */
export function MarcaHeroCta() {
  return <span id="fin-cta-hero" aria-hidden="true" className="block h-px" />;
}

export function BarraFija({ href, children }: { href: string; children: ReactNode }) {
  const [pasoHero, setPasoHero] = useState(false);
  const [otroCtaEnVista, setOtroCtaEnVista] = useState(false);
  const reduce = useReducedMotion();
  const visible = pasoHero && !otroCtaEnVista;

  useEffect(() => {
    const ancla = document.getElementById('fin-cta-hero');
    if (!ancla) return;
    const io = new IntersectionObserver(([e]) => setPasoHero(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
    io.observe(ancla);
    return () => io.disconnect();
  }, []);

  // Si un botón de compra de la página ya está en pantalla, la barra se esconde: un solo botón a la vista.
  useEffect(() => {
    const botones = document.querySelectorAll('[data-oculta-barra]');
    if (botones.length === 0) return;
    const enVista = new Set<Element>();
    const io = new IntersectionObserver((entradas) => {
      for (const e of entradas) {
        if (e.isIntersecting) enVista.add(e.target);
        else enVista.delete(e.target);
      }
      setOtroCtaEnVista(enVista.size > 0);
    }, { threshold: 0 });
    botones.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  return (
    <motion.div
      initial={false}
      animate={visible ? { y: 0, opacity: 1 } : { y: '110%', opacity: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.3, ease: EASE }}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-(--l-border) bg-(--l-sticky-bg) p-3 backdrop-blur md:hidden"
      aria-hidden={!visible}
    >
      <a
        href={href}
        tabIndex={visible ? 0 : -1}
        className="block rounded-full bg-(--l-primary) py-3 text-center font-bold text-(--l-primary-fg) [touch-action:manipulation] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-primary)"
      >
        {children}
      </a>
    </motion.div>
  );
}
