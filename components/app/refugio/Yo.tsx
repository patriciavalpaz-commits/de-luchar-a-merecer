'use client';

// YO — su nombre, su momento del día, su avance y el control de sus datos.

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, CreditCard, FileText, PenLine, LogOut, Mail, Pencil, ShieldCheck, Smartphone, Trash2 } from 'lucide-react';
import { momentoCorto, nombreVisible, type Respuestas } from '../onboarding/contenido';
import { Contador } from './Contador';
import { cuantosHechos, fechaDeApertura, fechaDeClave, flores, minutosParaTi, type CartaFutura, type Datos } from './datos';
import { Sobre } from './CartaVista';

export function Yo({
  datos,
  hoy,
  respuestas,
  email,
  onNombre,
  carta,
  onCarta,
  onBorrarTodo,
  onCerrarSesion,
}: {
  datos: Datos;
  hoy: Date;
  respuestas: Respuestas | null;
  onNombre: (n: string) => void;
  carta: { sellada?: CartaFutura; llego?: CartaFutura; leidas: number };
  onCarta: () => void;
  email: string;
  onBorrarTodo: () => void;
  onCerrarSesion: () => Promise<void>;
}) {
  const nombre = respuestas ? nombreVisible(respuestas) : 'tú';
  const [editando, setEditando] = useState(false);
  const [borrador, setBorrador] = useState(nombre === 'tú' ? '' : nombre);
  const [confirmar, setConfirmar] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const [a, m, d] = datos.inicio.split('-').map(Number);
  const desde = new Date(a, m - 1, d).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' });
  const limpio = borrador.trim().slice(0, 30);

  return (
    <div>
      <header className="flex flex-col items-center text-center">
        <span className="relative size-24 overflow-hidden rounded-full border-4 border-[var(--surface)] bg-[var(--lav-soft)] shadow-[var(--elev-2)]">
          <Image src="/img/lia-libre.webp" alt="" fill sizes="96px" className="object-cover" />
        </span>
        {editando ? (
          <form
            className="mt-4 flex w-full flex-col gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!limpio) return;
              onNombre(limpio);
              setEditando(false);
            }}
          >
            <label htmlFor="nombre" className="text-[0.8125rem] font-semibold text-[var(--text-secondary)]">
              ¿Cómo quieres que Lía te llame?
            </label>
            <input
              id="nombre"
              autoFocus
              value={borrador}
              maxLength={30}
              onChange={(e) => setBorrador(e.target.value)}
              autoComplete="given-name"
              className="min-h-12 w-full rounded-[var(--radius-button)] border border-[var(--border-sand)] bg-[var(--surface)] px-4 text-center text-[1rem] text-[var(--text-primary)] shadow-[inset_0_2px_4px_rgb(var(--tinta-rgb)/0.08)] focus-visible:outline-2 focus-visible:outline-[var(--brand-plum)]"
            />
            <div className="grid grid-cols-2 gap-2">
              <button type="button" className="btn-suave" onClick={() => setEditando(false)}>
                Cancelar
              </button>
              <button type="submit" className="btn-3d" aria-disabled={!limpio}>
                Guardar
              </button>
            </div>
          </form>
        ) : (
          <>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]">
              {nombre === 'tú' ? 'Tu espacio' : nombre}
            </h1>
            <button
              type="button"
              onClick={() => setEditando(true)}
              className="mt-1 flex min-h-11 items-center gap-1 px-3 text-[0.8125rem] font-semibold text-[var(--brand-plum)] underline decoration-[var(--border-sand)] underline-offset-4"
            >
              <Pencil className="size-4" aria-hidden="true" />
              {nombre === 'tú' ? 'Decirle a Lía mi nombre' : 'Cambiar mi nombre'}
            </button>
          </>
        )}
        <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">En tu refugio desde el {desde}</p>
      </header>

      <section aria-label="Tu avance" className="tarjeta-3d mt-6 grid grid-cols-3 divide-x divide-[var(--border-sand)] py-4 text-center">
        {[
          { n: cuantosHechos(datos), t: 'de 21 pasos' },
          { n: flores(datos), t: 'flores' },
          { n: minutosParaTi(datos), t: 'minutos tuyos' },
        ].map(({ n, t }) => (
          <div key={t} className="px-2">
            <p className="font-[family-name:var(--font-display)] text-[1.5rem] leading-none font-bold text-[var(--brand-plum)] tabular-nums"><Contador valor={n} /></p>
            <p className="mt-1 text-[0.8125rem] text-[var(--text-secondary)]">{t}</p>
          </div>
        ))}
      </section>

      <section aria-labelledby="tu-carta" className="mt-6">
        <h2 id="tu-carta" className="text-[0.8125rem] font-bold tracking-[0.14em] text-[var(--text-tertiary)] uppercase">
          Tu carta al futuro
        </h2>
        <button
          type="button"
          onClick={onCarta}
          className="permiso-carta mt-2 flex w-full items-center gap-4 p-4 text-left transition-transform duration-100 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-plum)]"
        >
          <span className="w-24 shrink-0">
            <Sobre />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-[family-name:var(--font-display)] text-[1.125rem] leading-snug font-bold text-balance text-[var(--text-primary)]">
              {carta.llego
                ? 'Llegó tu carta'
                : carta.sellada
                  ? `Se abre el ${fechaDeClave(carta.sellada.abre).toLocaleDateString('es', { day: 'numeric', month: 'long' })}`
                  : `Escríbele a la tú de ${fechaDeApertura(hoy).toLocaleDateString('es', { month: 'long' })}`}
            </span>
            <span className="mt-1 block text-[0.8125rem] leading-snug text-[var(--text-secondary)]">
              {carta.llego
                ? 'La tú de hace 3 meses te dejó unas palabras.'
                : carta.sellada
                  ? 'Tu carta está sellada. Lía te la entrega ese día.'
                  : 'Queda sellada 3 meses y tu refugio te la devuelve.'}
            </span>
            {!carta.sellada && !carta.llego && (
              <span className="mt-2 inline-flex items-center gap-1 text-[0.875rem] font-bold text-[var(--brand-plum)]">
                <PenLine className="size-4" aria-hidden="true" />
                Escribir mi carta
              </span>
            )}
          </span>
          <ChevronRight className="size-5 shrink-0 text-[var(--text-tertiary)]" aria-hidden="true" />
        </button>
      </section>

      <section aria-labelledby="ajustes" className="mt-6">
        <h2 id="ajustes" className="text-[0.8125rem] font-bold tracking-[0.14em] text-[var(--text-tertiary)] uppercase">
          Tu refugio
        </h2>
        <ul className="tarjeta-3d mt-2 divide-y divide-[var(--border-sand)]">
          <li className="flex items-center gap-3 p-4">
            <span className="gota" aria-hidden="true">
              <Smartphone className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[1rem] font-semibold text-[var(--text-primary)]">Tu momento</span>
              <span className="block text-[0.8125rem] text-[var(--text-secondary)]">
                Elegiste venir {momentoCorto(respuestas?.momento ?? null)}. Tu refugio está abierto a cualquier hora.
              </span>
            </span>
          </li>
          <li className="flex items-center gap-3 p-4">
            <span className="gota" aria-hidden="true">
              <ShieldCheck className="size-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[1rem] font-semibold text-[var(--text-primary)]">Lo que escribes es tuyo</span>
              <span className="block text-[0.8125rem] text-[var(--text-secondary)]">
                Tu avance se guarda en tu cuenta. Nadie más lo ve.
              </span>
            </span>
          </li>
          <li>
            <a
              href="mailto:delucharamerecer@gmail.com"
              className="flex min-h-16 items-center gap-3 p-4 transition-colors duration-200 active:bg-[var(--surface-2)]"
            >
              <span className="gota" aria-hidden="true">
                <Mail className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[1rem] font-semibold text-[var(--text-primary)]">Escríbenos</span>
                <span className="block truncate text-[0.8125rem] text-[var(--text-secondary)]">delucharamerecer@gmail.com</span>
              </span>
              <ChevronRight className="size-5 text-[var(--text-tertiary)]" aria-hidden="true" />
            </a>
          </li>
          <li>
            <Link href="/cancelar" className="flex min-h-16 items-center gap-3 p-4 transition-colors duration-200 active:bg-[var(--surface-2)]">
              <span className="gota" aria-hidden="true">
                <CreditCard className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[1rem] font-semibold text-[var(--text-primary)]">Mi suscripción</span>
                <span className="block text-[0.8125rem] text-[var(--text-secondary)]">Cómo cancelar o cambiar tu pago</span>
              </span>
              <ChevronRight className="size-5 text-[var(--text-tertiary)]" aria-hidden="true" />
            </Link>
          </li>
          <li>
            <Link href="/privacidad" className="flex min-h-16 items-center gap-3 p-4 transition-colors duration-200 active:bg-[var(--surface-2)]">
              <span className="gota" aria-hidden="true">
                <FileText className="size-5" />
              </span>
              <span className="min-w-0 flex-1 text-[1rem] font-semibold text-[var(--text-primary)]">Privacidad y términos</span>
              <ChevronRight className="size-5 text-[var(--text-tertiary)]" aria-hidden="true" />
            </Link>
          </li>
          <li>
            <button
              type="button"
              aria-disabled={saliendo}
              onClick={async () => {
                if (saliendo) return;
                setSaliendo(true);
                await onCerrarSesion();
              }}
              className="flex min-h-16 w-full items-center gap-3 p-4 text-left transition-colors duration-200 active:bg-[var(--surface-2)]"
            >
              <span className="gota" aria-hidden="true">
                <LogOut className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[1rem] font-semibold text-[var(--text-primary)]">{saliendo ? 'Cerrando sesión…' : 'Cerrar sesión'}</span>
                <span className="block truncate text-[0.8125rem] text-[var(--text-secondary)]">{email}</span>
              </span>
              <ChevronRight className="size-5 text-[var(--text-tertiary)]" aria-hidden="true" />
            </button>
          </li>
        </ul>
      </section>

      <section aria-labelledby="borrar" className="mt-6">
        <h2 id="borrar" className="sr-only">
          Borrar mis datos
        </h2>
        {confirmar ? (
          <div role="alertdialog" aria-labelledby="borrar-titulo" className="rounded-[var(--radius-card)] border border-[var(--error)] bg-[var(--surface)] p-4">
            <p id="borrar-titulo" className="text-[1rem] font-bold text-[var(--text-primary)]">
              ¿Borrar tu camino y tu muro?
            </p>
            <p className="mt-1 text-[0.875rem] text-[var(--text-secondary)]">
              Se borran tus pasos hechos, tus flores, tus minutos y tus cartas, en este celular y en tu cuenta. No se puede deshacer.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" className="btn-suave" onClick={() => setConfirmar(false)}>
                No, mantener
              </button>
              <button
                type="button"
                onClick={() => {
                  onBorrarTodo();
                  setConfirmar(false);
                }}
                className="min-h-11 rounded-full bg-[var(--error)] px-4 text-[0.875rem] font-bold text-[var(--surface)] transition-transform duration-100 active:translate-y-0.5"
              >
                Sí, borrar
              </button>
            </div>
          </div>
        ) : (
          <button type="button" onClick={() => setConfirmar(true)} className="btn-suave text-[var(--error)]!">
            <Trash2 className="size-4" aria-hidden="true" />
            Borrar mi avance
          </button>
        )}
      </section>
    </div>
  );
}
