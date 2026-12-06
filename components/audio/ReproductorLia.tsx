'use client';

// Reproductor de la voz de Lía (muestra de la landing y audios de cada etapa del cuaderno).
// Estados: listo · cargando · sonando · en pausa · terminado · error (con reintento).
// preload="none": no gasta datos del celular hasta que la persona toca "escuchar".

import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { LoaderCircle, Pause, Play, RotateCcw } from 'lucide-react';

type Estado = 'listo' | 'cargando' | 'sonando' | 'pausa' | 'terminado' | 'error';

function tiempo(s: number) {
  if (!Number.isFinite(s) || s < 0) return '0:00';
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${String(r).padStart(2, '0')}`;
}

export function ReproductorLia({
  src,
  titulo,
  duracion,
  grande = false,
}: {
  src: string;
  titulo: string;
  /** Duración conocida en segundos (se muestra antes de cargar el audio). */
  duracion: number;
  grande?: boolean;
}) {
  const reduce = useReducedMotion();
  const audio = useRef<HTMLAudioElement>(null);
  const [estado, setEstado] = useState<Estado>('listo');
  const [actual, setActual] = useState(0);
  const [total, setTotal] = useState(duracion);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const alTiempo = () => setActual(a.currentTime);
    const alDuracion = () => Number.isFinite(a.duration) && setTotal(a.duration);
    const alSonar = () => setEstado('sonando');
    const alEsperar = () => setEstado('cargando');
    const alPausa = () => setEstado((e) => (e === 'terminado' || e === 'error' ? e : 'pausa'));
    const alTerminar = () => setEstado('terminado');
    const alError = () => setEstado('error');
    a.addEventListener('timeupdate', alTiempo);
    a.addEventListener('loadedmetadata', alDuracion);
    a.addEventListener('playing', alSonar);
    a.addEventListener('waiting', alEsperar);
    a.addEventListener('pause', alPausa);
    a.addEventListener('ended', alTerminar);
    a.addEventListener('error', alError);
    return () => {
      a.removeEventListener('timeupdate', alTiempo);
      a.removeEventListener('loadedmetadata', alDuracion);
      a.removeEventListener('playing', alSonar);
      a.removeEventListener('waiting', alEsperar);
      a.removeEventListener('pause', alPausa);
      a.removeEventListener('ended', alTerminar);
      a.removeEventListener('error', alError);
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
      // Sin señal o el navegador bloqueó el audio: se ofrece reintentar.
      setEstado('error');
    }
  };

  const saltar = (pct: number) => {
    const a = audio.current;
    if (!a || !Number.isFinite(total) || total <= 0) return;
    a.currentTime = Math.min(total, Math.max(0, pct * total));
    setActual(a.currentTime);
  };

  const pct = total > 0 ? Math.min(100, (actual / total) * 100) : 0;
  const Icono = estado === 'sonando' ? Pause : estado === 'cargando' ? LoaderCircle : estado === 'terminado' || estado === 'error' ? RotateCcw : Play;
  const etiqueta =
    estado === 'sonando' ? `Pausar ${titulo}` : estado === 'terminado' ? `Escuchar de nuevo ${titulo}` : estado === 'error' ? `Reintentar ${titulo}` : `Escuchar ${titulo}`;
  const boton = grande ? 'size-16' : 'size-12';

  return (
    <div className="flex items-center gap-4">
      <audio ref={audio} src={src} preload="none" />
      <motion.button
        type="button"
        onClick={alternar}
        aria-label={etiqueta}
        whileTap={reduce ? undefined : { scale: 0.94 }}
        className={`${boton} flex shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--surface)] shadow-[0_3px_0_var(--accent-deep),0_10px_18px_-8px_color-mix(in_oklab,var(--accent)_70%,transparent)] [touch-action:manipulation] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand-plum)]`}
      >
        <Icono
          size={grande ? 28 : 22}
          aria-hidden="true"
          className={estado === 'cargando' && !reduce ? 'animate-spin' : ''}
          fill={estado === 'sonando' || estado === 'listo' || estado === 'pausa' ? 'currentColor' : 'none'}
        />
      </motion.button>
      <div className="min-w-0 flex-1">
        <p className={`truncate font-bold text-[var(--text-primary)] [font-family:var(--font-display)] ${grande ? 'text-lg' : 'text-base'}`}>{titulo}</p>
        <div
          role="slider"
          tabIndex={0}
          aria-label="Avance del audio"
          aria-valuemin={0}
          aria-valuemax={Math.round(total)}
          aria-valuenow={Math.round(actual)}
          aria-valuetext={`${tiempo(actual)} de ${tiempo(total)}`}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            saltar((e.clientX - r.left) / r.width);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') saltar((actual + 5) / total);
            if (e.key === 'ArrowLeft') saltar((actual - 5) / total);
          }}
          className="mt-2 flex h-6 cursor-pointer items-center [touch-action:manipulation]"
        >
          <span className="block h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-sand)]">
            <span className="block h-full rounded-full bg-[var(--accent)]" style={{ width: `${pct}%` }} />
          </span>
        </div>
        <p className="flex justify-between text-[0.8125rem] tabular-nums text-[var(--text-secondary)]" aria-live="polite">
          <span>{estado === 'error' ? 'No cargó. Revisa tu señal y toca de nuevo.' : tiempo(actual)}</span>
          {estado !== 'error' && <span>{tiempo(total)}</span>}
        </p>
      </div>
    </div>
  );
}
