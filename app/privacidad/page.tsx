import type { Metadata } from 'next';
import { PaginaLegal } from '@/components/landing/PaginaLegal';

export const metadata: Metadata = { title: 'Privacidad — De Luchar a Merecer' };

export default function Privacidad() {
  return (
    <PaginaLegal titulo="Aviso de privacidad">
      <p>
        Esta página explica qué datos tuyos usamos cuando compras el cuaderno o usas Mi Refugio, para qué, dónde se
        guardan y cómo puedes pedir que los veamos, corrijamos o borremos.
      </p>
      <h2>Qué datos recibimos</h2>
      <ul className="list-disc pl-5">
        <li>
          <strong>Al comprar:</strong> Hotmart procesa tu pago y nos comparte tu nombre, tu correo y el estado de tu
          compra o suscripción. Nunca vemos ni guardamos los datos de tu tarjeta.
        </li>
        <li>
          <strong>En Mi Refugio:</strong> tu correo, el nombre con el que quieres que Lía te llame, tus respuestas de
          bienvenida, los pasos que haces, cómo te sientes cada día y las cartas que escribes.
        </li>
        <li>
          <strong>Al navegar:</strong> contamos visitas y pasos (por ejemplo, «alguien empezó la prueba») de forma
          anónima, sin tu nombre ni tu correo y sin cookies de publicidad.
        </li>
      </ul>
      <p>
        Cómo te sientes y lo que escribes es información delicada. Solo se usa para acompañarte dentro de tu refugio:
        no la leemos, no la analizamos para publicidad y no la compartimos.
      </p>
      <h2>Para qué los usamos</h2>
      <p>
        Para darte acceso, guardar tu avance, enviarte el código para entrar y los avisos de tu suscripción (por
        ejemplo, antes de tu primer cobro o si un pago no pasó), responder tus mensajes de soporte y mejorar la web.
        No vendemos tus datos.
      </p>
      <h2>Quién nos ayuda a guardarlos</h2>
      <ul className="list-disc pl-5">
        <li>
          <strong>Hotmart</strong> — cobros y acceso a tus compras.
        </li>
        <li>
          <strong>Supabase</strong> — guarda tu cuenta y tu avance, en servidores en Brasil.
        </li>
        <li>
          <strong>Vercel</strong> — muestra esta web.
        </li>
        <li>
          <strong>Resend</strong> — envía los correos con tu código y tus avisos.
        </li>
      </ul>
      <p>
        Algunos de estos servicios funcionan desde otros países (por ejemplo, Estados Unidos). Solo reciben lo
        necesario para hacer su parte y deben protegerlo. El chat con Ruth es un servicio aparte, con su propia
        política.
      </p>
      <h2>Cookies</h2>
      <p>Solo usamos las necesarias para mantenerte dentro de tu refugio cuando entras. No usamos cookies de publicidad.</p>
      <h2>Cuánto tiempo los guardamos</h2>
      <p>
        Mientras tengas tu cuenta. Si cancelas, tu avance se guarda por si vuelves; puedes borrarlo tú misma desde
        «Yo» → «Borrar mi avance», o pedirnos que borremos tu cuenta completa.
      </p>
      <h2>Tus derechos</h2>
      <p>
        Estés en México, Colombia, Brasil, Argentina u otro país, puedes pedirnos ver, corregir o borrar tus datos, u
        oponerte a que los usemos, en cualquier momento escribiendo a{' '}
        <a href="mailto:delucharamerecer@gmail.com">delucharamerecer@gmail.com</a>. Te respondemos en un máximo de 15
        días. También puedes acudir a la autoridad de protección de datos de tu país.
      </p>
      <h2>Responsable</h2>
      <p>[Nombre del titular y país — pendiente de completar por la dueña del proyecto]</p>
    </PaginaLegal>
  );
}
