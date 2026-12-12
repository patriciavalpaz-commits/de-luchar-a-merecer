'use client';

import { useEffect } from 'react';
import { origen, track, type Evento } from '@/lib/medir';

/** Registra que se vio una página (una vez por montaje). */
export function MedirVista({ evento }: { evento: Evento }) {
  useEffect(() => {
    track(evento);
  }, [evento]);
  return null;
}

// Los dos productos de Hotmart: el cuaderno (pago único) y Mi Refugio (suscripción).
const PRODUCTO_APP = 'T108916200W';

/** Escucha cualquier enlace a un checkout de Hotmart en toda la web: checkout_iniciado.
 *  Además lleva el canal de origen a Hotmart como `sck`, para que el reporte de ventas diga de dónde vino cada compra. */
export function MedirCheckout() {
  useEffect(() => {
    const alTocar = (e: MouseEvent) => {
      const enlace = (e.target as Element | null)?.closest?.('a[href*="pay.hotmart.com"]');
      if (!(enlace instanceof HTMLAnchorElement)) return;
      const destino = new URL(enlace.href);
      const canal = origen()?.toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 40);
      if (canal && !destino.searchParams.has('sck')) {
        destino.searchParams.set('sck', canal);
        enlace.href = destino.toString();
      }
      const href = enlace.href;
      const plan = new URL(href).searchParams.get('off');
      track('checkout_iniciado', {
        producto: href.includes(PRODUCTO_APP) ? 'mi_refugio' : 'cuaderno',
        ...(plan ? { oferta: plan } : {}),
      });
    };
    document.addEventListener('click', alTocar, { capture: true });
    return () => document.removeEventListener('click', alTocar, { capture: true });
  }, []);
  return null;
}
