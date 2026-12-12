import type { Metadata } from 'next';
import Link from 'next/link';
import { PaginaLegal } from '@/components/landing/PaginaLegal';

export const metadata: Metadata = { title: 'Términos y Condiciones — De Luchar a Merecer' };

export default function Terminos() {
  return (
    <PaginaLegal titulo="Términos y Condiciones">
      <h2>Qué puedes comprar</h2>
      <p>
        <strong>El cuaderno De Luchar a Merecer</strong>: un PDF de 21 pasos con sus regalos, en un pago único. Es
        para tu uso personal; no se puede revender ni compartir públicamente.
      </p>
      <p>
        <strong>Mi Refugio</strong>: la app diaria de Lía, con suscripción mensual o anual. Es personal: tu cuenta es
        solo tuya.
      </p>
      <h2>Qué no es</h2>
      <p>
        Es un acompañamiento de autocuidado y reflexión. No es terapia, no es atención médica ni psicológica y no
        reemplaza a un profesional. Si estás pasando por una crisis, busca ayuda profesional o los servicios de
        emergencia de tu país. Es para personas mayores de 18 años.
      </p>
      <h2>Pago y acceso</h2>
      <p>
        Los pagos los procesa Hotmart; nunca vemos los datos de tu tarjeta. Al confirmarse, recibes el acceso en el
        correo con el que compraste. A Mi Refugio entras con ese mismo correo y un código que te enviamos, sin
        contraseña.
      </p>
      <h2>Suscripción a Mi Refugio</h2>
      <ul className="list-disc pl-5">
        <li>
          Empiezas con <strong>7 días gratis</strong>. Antes de pagar ves la fecha exacta de tu primer cobro.
        </li>
        <li>
          Si no cancelas antes de esa fecha, la suscripción se cobra y <strong>se renueva sola</strong> cada mes o cada
          año, según el plan que elegiste, al precio que viste al suscribirte.
        </li>
        <li>
          Puedes <strong>cancelar cuando quieras</strong>. Te explicamos cómo en{' '}
          <Link href="/cancelar">Cómo cancelar tu suscripción</Link>. Al cancelar, sigues entrando hasta el final del
          período ya pagado y no se te vuelve a cobrar.
        </li>
        <li>
          Si un cobro no pasa, te avisamos y tienes 7 días para actualizar tu medio de pago en Hotmart antes de que se
          pause tu acceso. Tu avance no se borra.
        </li>
      </ul>
      <h2>Reembolsos</h2>
      <p>
        Tienes 7 días de garantía desde tu pago. Los detalles están en <Link href="/reembolsos">Reembolsos</Link>.
      </p>
      <h2>Tus datos</h2>
      <p>
        Lo que escribes en tu refugio es tuyo. Te contamos qué guardamos y para qué en el{' '}
        <Link href="/privacidad">Aviso de privacidad</Link>.
      </p>
      <h2>Titular</h2>
      <p>[Nombre del titular y país — pendiente de completar por la dueña del proyecto]</p>
    </PaginaLegal>
  );
}
