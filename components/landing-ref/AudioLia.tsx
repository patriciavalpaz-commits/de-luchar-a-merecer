'use client';

// "Escucha a Lía": tarjeta con botón dorado y onda de barras que se pinta al avanzar
// (diseño 1:1 de la referencia). Estados: listo · cargando · sonando · pausa · terminado · error.

import { useEffect, useRef, useState } from 'react';
import { Headphones, LoaderCircle, Pause, Play, RotateCcw } from 'lucide-react';

const BARRAS = [35, 60, 45, 80, 55, 90, 40, 70, 50, 85, 30, 65, 75, 45, 95, 50, 70, 35, 80, 60, 40, 75, 55, 90, 45, 65, 30, 70, 50, 85];
const DURACION = 22;

type Estado = 'listo' | 'cargando' | 'sonando' | 'pausa' | 'terminado' | 'error';

function tiempo(s: number) {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  return `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
}

export function AudioLia() {
  const audio = useRef<HTMLAudioElement>(null);
  const [estado, setEstado] = useState<Estado>('listo');
  const [actual, setActual] = useState(0);
  const [total, setTotal] = useState(DURACION);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const alTiempo = () => setActual(a.currentTime);
    const alDuracion = () => {
      if (Number.isFinite(a.duration)) setTotal(a.duration);
    };
    const alSonar = () => setEstado('sonando');
    const alEsperar = () => setEstado('cargando');
    const alPausa = () => setEstado((e) => (e === 'terminado' || e === 'error' ? e : 'pausa'));
    const alTerminar = () => setEstado('terminado');
    const alError = () => setEstado('error');
    const eventos: [string, () => void][] = [
      ['timeupdate', alTiempo],
      ['loadedmetadata', alDuracion],
      ['playing', alSonar],
      ['waiting', alEsperar],
      ['pause', alPausa],
      ['ended', alTerminar],
      ['error', alError],
    ];
    for (const [n, f] of eventos) a.addEventListener(n, f);
    return () => {
      for (const [n, f] of eventos) a.removeEventListener(n, f);
    };
  }, []);

  const alternar = async () => {
    const a = audio.current;
    if (!a) return;
    if (estado === 'sonando' || estado === 'cargando') {
      a.pause();
      return;
    }
    if (estado === 'error') a.load();
    if (estado === 'terminado') a.currentTime = 0;
    setEstado('cargando');
    try {
      await a.play();
    } catch {
      setEstado('error');
    }
  };

  const saltar = (pct: number) => {
    const a = audio.current;
    if (!a || total <= 0) return;
    a.currentTime = Math.min(total, Math.max(0, pct * total));
    setActual(a.currentTime);
  };

  const avance = total > 0 ? actual / total : 0;
  const Icono = estado === 'sonando' ? Pause : estado === 'cargando' ? LoaderCircle : estado === 'terminado' || estado === 'error' ? RotateCcw : Play;
  const etiqueta =
    estado === 'sonando' ? 'Pausar el mensaje de Lía' : estado === 'error' ? 'Reintentar el mensaje de Lía' : 'Escuchar el mensaje de Lía';

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-(--l-border) bg-(--l-card) p-6 shadow-(--l-shadow-soft) sm:p-8">
      <div className="flex items-center gap-5">
        <button
          type="button"
          onClick={alternar}
          aria-label={etiqueta}
          className="relative flex size-16 shrink-0 items-center justify-center rounded-full bg-(image:--l-gradient-gold) text-(--l-accent-fg) transition [touch-action:manipulation] hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--l-primary)"
        >
          <Icono className={`relative size-6 ${Icono === Play ? 'translate-x-0.5' : ''} ${estado === 'cargando' ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden="true" />
        </button>
        <div className="min-w-0">
          <p className="text-xs font-bold tracking-[0.2em] text-(--l-gold-text) uppercase">Antes de seguir</p>
          <h2 className="l-serif mt-1 flex items-center gap-2 text-2xl font-bold">
            Escucha a Lía <Headphones className="size-5 shrink-0 text-(--l-gold)" aria-hidden="true" />
          </h2>
          <p className="mt-1 text-sm text-(--l-muted-fg)">Un mensaje corto para que sepas quién te acompaña aquí. Son 20 segundos; ponle volumen si puedes.</p>
        </div>
      </div>
      <div className="mt-5 flex items-center gap-3">
        <span className="w-9 shrink-0 text-right text-xs font-semibold text-(--l-muted-fg) tabular-nums">{tiempo(actual)}</span>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Avance del mensaje de Lía"
          aria-valuemin={0}
          aria-valuemax={Math.round(total)}
          aria-valuenow={Math.round(actual)}
          aria-valuetext={`${tiempo(actual)} de ${tiempo(total)}`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            saltar((e.clientX - r.left) / r.width);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') saltar((actual + 3) / total);
            if (e.key === 'ArrowLeft') saltar((actual - 3) / total);
          }}
          className="flex h-10 flex-1 cursor-pointer items-center gap-[0.1875rem] [touch-action:manipulation]"
        >
          {BARRAS.map((h, i) => (
            <span
              key={i}
              style={{ height: `${h}%` }}
              className={`flex-1 rounded-full transition-colors ${i / BARRAS.length <= avance ? 'bg-(--l-gold)' : 'bg-(--l-border)'}`}
            />
          ))}
        </div>
        <span className="w-9 shrink-0 text-xs font-semibold text-(--l-muted-fg) tabular-nums">{tiempo(total)}</span>
      </div>
      <p className="sr-only" aria-live="polite">
        {estado === 'error' ? 'No cargó el audio. Revisa tu señal y toca de nuevo.' : ''}
      </p>
      {estado === 'error' && <p className="mt-3 text-center text-sm text-(--l-muted-fg)">No cargó. Revisa tu señal y toca de nuevo.</p>}
      <audio ref={audio} src="/audio/mensaje-de-lia.mp3" preload="metadata" />
    </div>
  );
}
