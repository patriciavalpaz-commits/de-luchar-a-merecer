"use client";

// Carrusel horizontal: en el celular se desliza con el dedo; en la computadora se mueve
// con las flechas, arrastrando con el mouse o con las flechas del teclado.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate } from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function Carrusel({
  children,
  className = "",
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const arrastre = useRef<{ x: number; scroll: number; movio: boolean } | null>(
    null,
  );
  const [puedeIzq, setPuedeIzq] = useState(false);
  const [puedeDer, setPuedeDer] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const medir = () => {
      setPuedeIzq(el.scrollLeft > 4);
      setPuedeDer(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    medir();
    el.addEventListener("scroll", medir, { passive: true });
    window.addEventListener("resize", medir);
    return () => {
      el.removeEventListener("scroll", medir);
      window.removeEventListener("resize", medir);
    };
  }, []);

  const mover = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const destino = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, el.scrollLeft + dir * el.clientWidth * 0.8));
    if (reduce) {
      el.scrollLeft = destino;
      return;
    }
    // Animación propia (el scroll "smooth" nativo se traba con scroll-snap en algunos navegadores).
    el.style.scrollSnapType = "none";
    animate(el.scrollLeft, destino, {
      duration: 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.scrollLeft = v;
      },
      onComplete: () => {
        el.style.scrollSnapType = "";
      },
    });
  };

  const flecha =
    "absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 items-center justify-center rounded-full border border-(--l-border) bg-(--l-card) text-(--l-primary) shadow-(--l-shadow-soft) transition hover:scale-105 active:scale-95 disabled:pointer-events-none disabled:opacity-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-primary) md:flex";

  return (
    <div className="relative">
      <button
        type="button"
        aria-label="Ver anteriores"
        onClick={() => mover(-1)}
        disabled={!puedeIzq}
        className={`${flecha} left-2`}
      >
        <ChevronLeft className="size-6" aria-hidden="true" />
      </button>
      <div
        ref={ref}
        tabIndex={0}
        role="region"
        aria-label={ariaLabel}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") mover(1);
          if (e.key === "ArrowLeft") mover(-1);
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "mouse" || !ref.current) return;
          arrastre.current = {
            x: e.clientX,
            scroll: ref.current.scrollLeft,
            movio: false,
          };
        }}
        onPointerMove={(e) => {
          const d = arrastre.current;
          const el = ref.current;
          if (!d || !el) return;
          const dx = e.clientX - d.x;
          if (Math.abs(dx) > 4) {
            d.movio = true;
            el.style.scrollSnapType = "none";
            el.scrollLeft = d.scroll - dx;
          }
        }}
        onPointerUp={() => {
          if (ref.current) ref.current.style.scrollSnapType = "";
          arrastre.current = null;
        }}
        onPointerLeave={() => {
          if (ref.current) ref.current.style.scrollSnapType = "";
          arrastre.current = null;
        }}
        onDragStart={(e) => e.preventDefault()}
        className={`l-scroll md:cursor-grab md:active:cursor-grabbing ${className}`}
      >
        {children}
      </div>
      <button
        type="button"
        aria-label="Ver siguientes"
        onClick={() => mover(1)}
        disabled={!puedeDer}
        className={`${flecha} right-2`}
      >
        <ChevronRight className="size-6" aria-hidden="true" />
      </button>
    </div>
  );
}
