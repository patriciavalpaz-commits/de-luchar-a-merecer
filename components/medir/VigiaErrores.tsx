'use client';

import { useEffect } from 'react';
import { reportarError } from '@/lib/errores';

// Ruido que no es un fallo de la web (extensiones del navegador, avisos inofensivos).
const RUIDO = [/ResizeObserver loop/i, /^Script error\.?$/i, /chrome-extension:|moz-extension:|safari-extension:/i];

function esRuido(mensaje: string, archivo?: string): boolean {
  if (RUIDO.some((r) => r.test(mensaje))) return true;
  // Errores de scripts ajenos (extensiones, traductores) no son de la web.
  return Boolean(archivo && !archivo.startsWith(window.location.origin));
}

/** Escucha los fallos que no atrapa ninguna página (botones, cargas) y los anota para el panel. */
export function VigiaErrores() {
  useEffect(() => {
    const alFallar = (e: ErrorEvent) => {
      if (esRuido(e.message ?? '', e.filename)) return;
      reportarError('navegador', e.error ?? e.message);
    };
    const alRechazar = (e: PromiseRejectionEvent) => {
      const motivo = e.reason;
      const texto = motivo instanceof Error ? motivo.message : String(motivo ?? '');
      if (esRuido(texto)) return;
      reportarError('navegador', motivo);
    };
    window.addEventListener('error', alFallar);
    window.addEventListener('unhandledrejection', alRechazar);
    return () => {
      window.removeEventListener('error', alFallar);
      window.removeEventListener('unhandledrejection', alRechazar);
    };
  }, []);
  return null;
}
