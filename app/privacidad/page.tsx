import type { Metadata } from 'next';
import { PaginaLegal } from '@/components/landing/PaginaLegal';

export const metadata: Metadata = { title: 'Privacidad — De Luchar a Merecer' };

export default function Privacidad() {
  return (
    <PaginaLegal titulo="Aviso de privacidad">
      <p>
        Esta página explica qué datos tuyos usamos cuando compras el cuaderno De Luchar a Merecer y para qué.
      </p>
      <h2>Qué datos recibimos</h2>
      <p>
        Cuando compras, Hotmart procesa tu pago y nos comparte tu nombre y tu correo para poder enviarte el
        acceso. Nunca vemos ni guardamos los datos de tu tarjeta.
      </p>
      <h2>Para qué los usamos</h2>
      <p>
        Para enviarte tu cuaderno y tus regalos, responder tus mensajes de soporte y, si lo aceptas, avisarte de
        novedades. No vendemos ni compartimos tus datos con nadie más.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Puedes pedirnos ver, corregir o borrar tus datos en cualquier momento escribiendo a
        <a href="mailto:delucharamerecer@gmail.com">delucharamerecer@gmail.com</a>.
      </p>
      <h2>Responsable</h2>
      <p>[Nombre del titular y país — pendiente de completar por la dueña del proyecto]</p>
    </PaginaLegal>
  );
}
