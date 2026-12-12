import type { Metadata } from 'next';
import Link from 'next/link';
import { PaginaLegal } from '@/components/landing/PaginaLegal';

export const metadata: Metadata = { title: 'Reembolsos — De Luchar a Merecer' };

export default function Reembolsos() {
  return (
    <PaginaLegal titulo="Política de reembolsos">
      <h2>La Garantía del Primer Respiro</h2>
      <p>
        Si en los 7 días siguientes a tu compra sientes que el cuaderno no es para ti, puedes pedir el reembolso
        del total pagado. Sin preguntas.
      </p>
      <h2>Mi Refugio (suscripción)</h2>
      <p>
        Tus primeros 7 días son gratis: si cancelas antes de tu primer cobro, no pagas nada. Si ya se hizo el cobro y
        dentro de los 7 días siguientes sientes que no es para ti, también puedes pedir el reembolso de ese pago.
        Para dejar de pagar en adelante, mira <Link href="/cancelar">cómo cancelar tu suscripción</Link>.
      </p>
      <h2>Cómo pedirlo</h2>
      <p>
        Desde tu cuenta de Hotmart, en la sección de compras, o escribiéndonos a <a href="mailto:delucharamerecer@gmail.com">delucharamerecer@gmail.com</a>. El reembolso lo procesa Hotmart al mismo medio de pago que usaste.
      </p>
    </PaginaLegal>
  );
}
