import type { Metadata } from 'next';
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
      <h2>Cómo pedirlo</h2>
      <p>
        Desde tu cuenta de Hotmart, en la sección de compras, o escribiéndonos a <a href="mailto:delucharamerecer@gmail.com">delucharamerecer@gmail.com</a>. El reembolso lo procesa Hotmart al mismo medio de pago que usaste.
      </p>
    </PaginaLegal>
  );
}
