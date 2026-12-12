import type { Metadata } from 'next';
import { PaginaLegal } from '@/components/landing/PaginaLegal';

export const metadata: Metadata = { title: 'Cómo cancelar tu suscripción — De Luchar a Merecer' };

// Cancelar debe ser tan fácil como suscribirse (47 · capa de suscripción).
export default function Cancelar() {
  return (
    <PaginaLegal titulo="Cómo cancelar tu suscripción">
      <p>
        Puedes cancelar Mi Refugio cuando quieras, sin llamadas ni explicaciones. Si cancelas durante tus 7 días
        gratis, no se te cobra nada.
      </p>
      <h2>Desde tu cuenta de Hotmart (2 minutos)</h2>
      <ol className="list-decimal pl-5">
        <li>
          Entra a{' '}
          <a href="https://consumer.hotmart.com" target="_blank" rel="noopener noreferrer">
            consumer.hotmart.com
          </a>{' '}
          con el mismo correo con el que te suscribiste.
        </li>
        <li>Busca «Mi Refugio — De Luchar a Merecer» en tus compras.</li>
        <li>Elige cancelar la suscripción y confirma.</li>
      </ol>
      <h2>O te ayudamos nosotras</h2>
      <p>
        Escríbenos a <a href="mailto:delucharamerecer@gmail.com">delucharamerecer@gmail.com</a> desde el correo de
        tu compra con la palabra «cancelar». La cancelamos por ti y te confirmamos por correo.
      </p>
      <h2>Qué pasa después</h2>
      <p>
        Sigues entrando a tu refugio hasta el final del período que ya pagaste. Tu avance, tus flores y tus cartas
        quedan guardados: si vuelves, te esperan tal como los dejaste. Si prefieres que los borremos, también puedes
        pedirlo.
      </p>
    </PaginaLegal>
  );
}
