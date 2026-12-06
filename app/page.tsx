'use client';

// Landing del workbook "De Luchar a Merecer" — kit canónico (19/55) en orden fijo.
// Todo el copy sale de docs/copy/landing.md (trazado a FICHA-AVATAR.md).
// Modelo: venta directa → el CTA va al checkout de Hotmart (pendiente de crear;
// mientras tanto apunta a la oferta).

import Image from 'next/image';
import {
  BedDouble,
  BookHeart,
  HandHelping,
  Headphones,
  Hourglass,
  Mail,
  Moon,
  PenLine,
  Weight,
} from 'lucide-react';
import { Hero } from '@/components/landing/Hero';
import { Problema } from '@/components/landing/Problema';
import { Agitacion } from '@/components/landing/Agitacion';
import { Solucion } from '@/components/landing/Solucion';
import { CuadernoPorDentro } from '@/components/landing/CuadernoPorDentro';
import { OfertaUnica } from '@/components/landing/OfertaUnica';
import { Garantia } from '@/components/landing/Garantia';
import { Faq } from '@/components/landing/Faq';
import { CtaFinal } from '@/components/landing/CtaFinal';
import { FooterLegal } from '@/components/landing/FooterLegal';
import { StickyCtaMobile } from '@/components/landing/ui';
import { Logo } from '@/components/landing/Logo';

const CTA_HREF = process.env.NEXT_PUBLIC_HOTMART_CHECKOUT_URL ?? '#oferta';
const CTA_LABEL = 'Quiero soltar la carga';

export default function Landing() {
  return (
    <div className="min-h-dvh bg-[var(--bg)] text-[var(--text-primary)] [font-family:var(--font-body)]">
      <Hero
        appName=""
        tagline="Ya no sobrevivo, ahora recibo"
        logo={<Logo />}
        h1Marked="Deja de [acento]poder con todo[/acento] y empieza a recibir"
        subtitleMarked="21 pasos con [b]las 3 R de Lía[/b] para descansar sin culpa."
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
        socialProof={<span>Pago único de $12 · Garantía de 7 días · Acceso inmediato</span>}
        visual={
          <Image
            src="/img/lia-hero.webp"
            alt="Lía mira al cielo con una sonrisa tranquila, entre flores de lavanda al atardecer"
            width={1200}
            height={1097}
            sizes="(min-width: 768px) 560px, 100vw"
            priority
            className="h-auto w-full"
          />
        }
      />

      <Problema
        titulo="¿Te suena?"
        preguntas={[
          { icon: Weight, textoMarked: '¿Dices «yo lo hago» aunque ya [b]no puedes más[/b]?' },
          { icon: BedDouble, textoMarked: '¿Cuando por fin descansas, llega la [b]culpa[/b]?' },
          { icon: HandHelping, textoMarked: '¿Pedir ayuda te hace sentir que molestas?' },
          { icon: Moon, textoMarked: '¿De noche sientes un nudo en el estómago?' },
          { icon: Hourglass, textoMarked: '¿Siempre te dejas para después?' },
        ]}
      />

      <Agitacion
        frases={[
          'Ser «la fuerte» empezó como una armadura. Con los años, se volvió [b]una cárcel[/b].',
          'Si te quiebras, sientes que decepcionas. Si pides ayuda, sientes que molestas.',
          'Otro año así no es aguantar: es [acento]dejar tu vida en pausa[/acento].',
        ]}
        contraste={{
          labelHoy: 'Hoy',
          hoy: 'Sostienes a todos, y nadie te sostiene a ti.',
          labelFuturo: 'En un año, si nada cambia',
          futuro: 'La misma carga, con un año menos de vida propia.',
        }}
      />

      <Solucion
        tituloMarked="De luchar a [acento]merecer[/acento], paso a paso"
        mecanismo="las 3 R de Lía"
        bigIdeaMarked="No te falta fuerza: te falta permiso. Lía te acompaña con las 3 R a [b]soltar sin culpa[/b]."
        pasos={[
          { titulo: 'Reconocer', detalle: 'Ves todo lo que cargas y desde cuándo lo cargas.' },
          { titulo: 'Recuperarte', detalle: 'Descansas sin culpa y aprendes a decir que no.' },
          { titulo: 'Recibir', detalle: 'Pides, aceptas ayuda y te dejas cuidar sin deber nada.' },
        ]}
        antesDespues={{
          labelAntes: 'Antes',
          antes: '«No te preocupes, yo lo hago», aunque ya no puedas.',
          labelDespues: 'Después',
          despues: '«Hoy no puedo, ¿me ayudas?», y el mundo no se cae.',
        }}
      />

      <CuadernoPorDentro
        tituloMarked="Así es tu cuaderno [acento]por dentro[/acento]"
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
      />

      <OfertaUnica
        tituloMarked="Todo para empezar hoy por [acento]$12[/acento]"
        incluye={[
          {
            icon: BookHeart,
            titulo: 'Cuaderno De Luchar a Merecer',
            detalle: '21 pasos con las 3 R: Reconocer, Recuperarte y Recibir.',
          },
          {
            icon: Headphones,
            titulo: 'Audio de Lía «Permiso para soltar»',
            detalle: 'Para escuchar antes de dormir o caminando.',
          },
          {
            icon: Mail,
            titulo: 'Cartas para mi nueva versión',
            detalle: 'Escribes hoy a la mujer que vas a ser en 21 pasos.',
          },
          {
            icon: PenLine,
            titulo: 'Espacios para escribir tu cambio',
            detalle: 'Cada paso termina con tu prueba: lo que soltaste y recibiste.',
          },
        ]}
        nota="Pago único"
        precio="$12"
        descomposicion="Lo que cuestan un par de cafés · menos de $0.60 por paso"
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
        confianza={['Acceso inmediato a tu correo', 'Pago seguro con Hotmart', 'Úsalo en el celular o imprímelo']}
      />

      <Garantia
        nombre="La Garantía del Primer Respiro"
        condicionMarked="Empieza los primeros pasos. Si en 7 días sientes que no es para ti, pides el reembolso y [b]te devolvemos todo[/b]. Sin preguntas."
        pisoLegal="Respaldada por la garantía Hotmart de 7 días"
      />

      <Faq
        items={[
          {
            pregunta: 'No tengo tiempo, ¿esto es para mí?',
            respuestaMarked:
              'Cada práctica dura de 1 a 3 minutos. Si un día no puedes, no pierdes nada: [b]retomas donde quedaste[/b], sin culpa.',
          },
          {
            pregunta: '¿Ponerme primero no es egoísta?',
            respuestaMarked:
              'Cuidarte no es quitarle a nadie: es [b]dejar de darte en pedazos[/b]. Quien descansa sostiene mejor a los suyos.',
          },
          {
            pregunta: 'Ya probé cosas así y no me funcionaron.',
            respuestaMarked:
              'Esto no es manifestación ni te pide más fuerza: son [b]actos pequeños de 1 a 3 minutos[/b] que se adaptan a tus días difíciles.',
          },
          {
            pregunta: '¿Cómo lo recibo y es seguro pagar?',
            respuestaMarked:
              'El pago lo procesa Hotmart y al confirmarse te llega el acceso a tu correo. Lo usas en el celular o lo imprimes, con [b]7 días de garantía[/b].',
          },
          {
            pregunta: '¿Reemplaza a la terapia?',
            respuestaMarked:
              'No. Es un acompañamiento de autocuidado. Si estás pasando por algo muy difícil, busca también apoyo profesional.',
          },
        ]}
      />

      <CtaFinal
        h2Marked="Esta vez, [acento]te toca recibir[/acento] a ti"
        futurePacingMarked="Imagina una noche sin nudo en el estómago: dijiste «hoy no puedo», descansaste, y nada se cayó."
        ctaLabel={CTA_LABEL}
        ctaHref={CTA_HREF}
        recap="Pago único de $12 · Garantía de 7 días"
        psMarked="PS: El cuaderno De Luchar a Merecer te guía en 21 pasos con las 3 R de Lía para descansar, pedir y recibir sin culpa. Hoy es tuyo por $12, con 7 días de garantía."
      />

      <FooterLegal
        appName="De Luchar a Merecer"
        logo={<Logo />}
        anio={2026}
        soporteEmail=""
        enlaces={[
          { label: 'Privacidad', href: '/privacidad' },
          { label: 'Términos y Condiciones', href: '/terminos' },
          { label: 'Reembolsos', href: '/reembolsos' },
        ]}
      />

      <StickyCtaMobile labelComercial={CTA_LABEL} href={CTA_HREF} />
    </div>
  );
}
