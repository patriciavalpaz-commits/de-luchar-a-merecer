// Página de escucha a la que llevan los códigos QR del cuaderno (una por etapa).
// Rutas fijas (/escuchar/reconocer, /recuperarte, /recibir): los QR impresos nunca cambian.
// Fuera de buscadores: es contenido para quien ya compró el cuaderno.

import type { Metadata } from 'next';
import Image from 'next/image';
import { Headphones } from 'lucide-react';
import { ReproductorLia } from '@/components/audio/ReproductorLia';

const ETAPAS = {
  reconocer: {
    numero: 1,
    nombre: 'Reconocer',
    frase: 'Lo que cargo',
    antes: 'Escúchalo antes de abrir el Paso 1.',
    src: '/audio/etapa-1-reconocer.mp3',
    duracion: 127,
    img: '/img/lia-ventana.webp',
    alt: 'Lía mirando la lluvia por la ventana, con una taza al lado',
  },
  recuperarte: {
    numero: 2,
    nombre: 'Recuperarte',
    frase: 'Descansar sin culpa',
    antes: 'Escúchalo antes de abrir el Paso 8.',
    src: '/audio/etapa-2-recuperarte.mp3',
    duracion: 119,
    img: '/img/lia-respira.webp',
    alt: 'Lía respirando tranquila con los ojos cerrados',
  },
  recibir: {
    numero: 3,
    nombre: 'Recibir',
    frase: 'Dejarme cuidar',
    antes: 'Escúchalo antes de abrir el Paso 15.',
    src: '/audio/etapa-3-recibir.mp3',
    duracion: 118,
    img: '/img/lia-libre.webp',
    alt: 'Lía bailando feliz en un campo de lavanda al atardecer',
  },
} as const;
export type Slug = keyof typeof ETAPAS;

export function metadataEtapa(slug: Slug): Metadata {
  const e = ETAPAS[slug];
  return { title: `Etapa ${e.numero} · ${e.nombre} — Escucha a Lía`, robots: { index: false, follow: false } };
}

export function PaginaEtapa({ slug }: { slug: Slug }) {
  const e = ETAPAS[slug];
  return (
    <main className="app-fondo min-h-dvh text-[var(--text-primary)] [font-family:var(--font-body)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[27.5rem] flex-col px-5 pb-8">
        <p className="pt-6 text-center font-[family-name:var(--font-display)] text-[0.8125rem] text-[var(--text-secondary)]">
          De Luchar a <span className="font-[family-name:var(--font-script)] text-2xl text-[var(--brand-plum)]">Merecer</span>
        </p>

        <div className="tarjeta-3d relative mt-6 h-[17.5rem] overflow-hidden">
          <Image src={e.img} alt={e.alt} fill priority sizes="(max-width: 440px) 100vw, 440px" className="object-cover object-[50%_25%]" />
        </div>

        <p className="mt-8 text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">Etapa {e.numero}</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-[2rem] font-bold leading-[1.1]">{e.nombre}</h1>
        <p className="mt-1 font-[family-name:var(--font-script)] text-[1.75rem] leading-tight text-[var(--brand-plum)]">{e.frase}</p>

        <section aria-label={`Audio de Lía para la etapa ${e.nombre}`} className="tarjeta-3d borde-degrade mt-6 p-4">
          <ReproductorLia src={e.src} titulo={`Lía · ${e.nombre}`} duracion={e.duracion} grande />
        </section>

        <ul className="mt-6 flex flex-col gap-3 text-[0.9375rem] leading-snug text-[var(--text-secondary)]">
          <li className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[var(--lav-soft)] text-[var(--lav)]" aria-hidden="true">
              <Headphones size={16} />
            </span>
            <span>
              <strong className="font-semibold text-[var(--text-primary)]">{e.antes}</strong> Son unos 2 minutos: si puedes, con audífonos y en un lugar tranquilo.
            </span>
          </li>
        </ul>

        <p className="mt-auto pt-8 text-center font-[family-name:var(--font-script)] text-2xl text-[var(--brand-plum)]">Con cariño, Lía</p>
      </div>
    </main>
  );
}
