'use client';

// Entró con su correo, pero hoy no tiene una suscripción vigente. Nunca un error seco:
// qué pasó + qué puede hacer (volver a suscribirse, entrar con otro correo o escribirnos).

import { useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Mail, Sprout } from 'lucide-react';
import { supabaseNavegador } from '@/lib/supabase/navegador';

const TEXTOS: Record<'terminada' | 'detenida' | 'ninguna', { titulo: string; acento: string; cuerpo: string; cta: string | null }> = {
  terminada: {
    titulo: 'Tu suscripción',
    acento: 'terminó',
    cuerpo: 'Tu avance, tus flores y tus pasos siguen guardados. Cuando quieras volver, te esperan tal como los dejaste.',
    cta: 'Volver a mi refugio',
  },
  detenida: {
    titulo: 'Tu suscripción',
    acento: 'no está activa',
    cuerpo: 'Si crees que es un error, escríbenos y lo revisamos contigo.',
    cta: null,
  },
  ninguna: {
    titulo: 'No encontramos',
    acento: 'tu suscripción',
    cuerpo: '¿Compraste con otro correo? Entra con ese. Si todavía no tienes tu refugio, puedes empezar con 7 días gratis.',
    cta: 'Empezar mis 7 días gratis',
  },
};

export function SinAcceso({ email, estado }: { email: string; estado: string | null }) {
  const [saliendo, setSaliendo] = useState(false);
  const router = useRouter();
  const caso = estado === null ? 'ninguna' : estado === 'reembolsada' || estado === 'contracargo' ? 'detenida' : 'terminada';
  const t = TEXTOS[caso];

  async function otroCorreo() {
    if (saliendo) return;
    setSaliendo(true);
    await supabaseNavegador().auth.signOut();
    router.replace('/app/entrar');
  }

  return (
    <main className="app-fondo flex min-h-dvh flex-col px-4 pt-12 pb-8">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <header className="flex flex-col items-center text-center">
          <span
            className="entra relative size-24 overflow-hidden rounded-full border-4 border-[var(--surface)] bg-[var(--lav-soft)] shadow-[var(--elev-2)]"
            style={{ '--i': 0 } as CSSProperties}
          >
            <Image src="/img/lia-ventana.webp" alt="" fill sizes="96px" priority className="object-cover" />
          </span>
          <h1
            className="entra mt-6 font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]"
            style={{ '--i': 1 } as CSSProperties}
          >
            {t.titulo} <span className="text-[var(--brand-plum)]">{t.acento}</span>
          </h1>
          <p className="entra mt-2 text-[0.875rem] text-[var(--text-secondary)]" style={{ '--i': 2 } as CSSProperties}>
            Entraste como <strong className="font-semibold break-all text-[var(--text-primary)]">{email}</strong>
          </p>
        </header>

        <section className="entra tarjeta-3d mt-6 p-4" style={{ '--i': 3 } as CSSProperties}>
          <p className="text-[1rem] leading-relaxed text-[var(--text-primary)]">{t.cuerpo}</p>
          {t.cta && (
            <Link href="/app/plan" className="btn-3d mt-4 w-full">
              <Sprout className="size-5" aria-hidden="true" />
              {t.cta}
            </Link>
          )}
          <div className="mt-2 grid gap-2">
            <button type="button" className="btn-suave" onClick={otroCorreo} aria-disabled={saliendo}>
              <LogOut className="size-4" aria-hidden="true" />
              {saliendo ? 'Saliendo…' : 'Entrar con otro correo'}
            </button>
            <a
              className="btn-suave"
              href={`mailto:delucharamerecer@gmail.com?subject=${encodeURIComponent('Mi acceso a Mi Refugio')}`}
            >
              <Mail className="size-4" aria-hidden="true" />
              Escríbenos
            </a>
          </div>
        </section>
      </div>
    </main>
  );
}
