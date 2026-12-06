import type { Metadata } from 'next';
import { PaginaLegal } from '@/components/landing/PaginaLegal';

export const metadata: Metadata = { title: 'Términos y Condiciones — De Luchar a Merecer' };

export default function Terminos() {
  return (
    <PaginaLegal titulo="Términos y Condiciones">
      <h2>Qué compras</h2>
      <p>
        Un producto digital: el cuaderno De Luchar a Merecer en PDF, con sus regalos (audio y cartas). Es para tu
        uso personal; no se puede revender ni compartir públicamente.
      </p>
      <h2>Qué no es</h2>
      <p>
        Es un acompañamiento de autocuidado y reflexión. No es terapia, no es atención médica ni psicológica y no
        reemplaza a un profesional. Si estás pasando por una crisis, busca ayuda profesional o los servicios de
        emergencia de tu país.
      </p>
      <h2>Pago y acceso</h2>
      <p>
        El pago lo procesa Hotmart. Al confirmarse, recibes el acceso en el correo con el que compraste.
      </p>
      <h2>Reembolsos</h2>
      <p>Tienes 7 días de garantía. Los detalles están en la página de Reembolsos.</p>
      <h2>Titular</h2>
      <p>[Nombre del titular y país — pendiente de completar por la dueña del proyecto]</p>
    </PaginaLegal>
  );
}
