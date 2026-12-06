'use client';

// Piezas interactivas de la landing (1:1 con la referencia):
// "¿Cómo te sientes hoy?" (chips con mensaje de Lía) y las preguntas frecuentes (acordeón).

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const ANIMOS = [
  { emoji: '😢', label: 'Cansada', msg: 'Estar cansada no te hace débil; te hace humana. Hoy no tienes que demostrar nada.' },
  { emoji: '😮‍💨', label: 'Agotada', msg: 'Has sostenido demasiado tiempo. Soltar un poco no es rendirte: es empezar a vivir.' },
  { emoji: '😟', label: 'Con miedo', msg: 'El miedo a fallar pesa. Aquí vas paso a paso, sin presión y sin frases vacías.' },
  { emoji: '😔', label: 'Nunca es suficiente', msg: 'Lo que haces ya es mucho. Mereces tranquilidad sin tener que ganártela.' },
  { emoji: '😍', label: 'Con esperanza', msg: 'Esa chispa es el inicio de tu nuevo capítulo. Vamos a cuidarla juntas.' },
];

export function ComoTeSientes() {
  const [elegido, setElegido] = useState<number | null>(null);
  return (
    <>
      <p className="mt-8 font-semibold" id="animo-titulo">
        ¿Cómo te sientes hoy?
      </p>
      <div className="mt-4 flex flex-wrap justify-center gap-3" role="group" aria-labelledby="animo-titulo">
        {ANIMOS.map((a, i) => {
          const activo = elegido === i;
          return (
            <button
              key={a.label}
              type="button"
              aria-pressed={activo}
              onClick={() => setElegido(activo ? null : i)}
              className={`min-h-11 rounded-full border px-5 py-2.5 shadow-(--l-shadow-sm) transition [touch-action:manipulation] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-primary) ${
                activo ? 'border-(--l-primary) bg-(--l-primary) text-(--l-primary-fg)' : 'border-(--l-border) bg-(--l-card) hover:border-(--l-primary)'
              }`}
            >
              <span aria-hidden="true">{a.emoji}</span> {a.label}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {elegido !== null && (
          <p
            key={elegido}
            className="l-serif mx-auto mt-6 max-w-xl animate-[l-aparece_300ms_ease-out] rounded-2xl bg-(--l-card) p-5 text-lg text-(--l-primary) italic shadow-(--l-shadow-sm) motion-reduce:animate-none"
          >
            {ANIMOS[elegido].msg}
          </p>
        )}
      </div>
    </>
  );
}

export interface Pregunta {
  pregunta: string;
  respuesta: string;
}

export function Preguntas({ items }: { items: Pregunta[] }) {
  const [abierta, setAbierta] = useState<number | null>(0);
  return (
    <div className="mt-8 divide-y divide-(--l-border) border-y border-(--l-border)">
      {items.map((it, i) => {
        const open = abierta === i;
        const id = `faq-${i}`;
        return (
          <div key={it.pregunta}>
            <button
              type="button"
              aria-expanded={open}
              aria-controls={id}
              onClick={() => setAbierta(open ? null : i)}
              className="flex min-h-11 w-full items-center justify-between gap-4 py-5 text-left font-semibold [touch-action:manipulation] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--l-primary)"
            >
              {it.pregunta}
              <ChevronDown className={`size-5 shrink-0 transition motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
            </button>
            <div
              id={id}
              aria-hidden={!open}
              className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
            >
              <p className="overflow-hidden text-(--l-muted-fg)">
                <span className="block pb-5">{it.respuesta}</span>
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
