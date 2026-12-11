import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from 'next/navigation';
import { Esqueleto, RefugioCliente } from '@/components/app/refugio/RefugioCliente';
import { SinAcceso } from '@/components/app/entrar/SinAcceso';
import { sesionYAcceso } from '@/lib/supabase/servidor';

export const metadata: Metadata = {
  title: 'Mi Refugio — De Luchar a Merecer',
  robots: { index: false },
};

// La puerta se decide EN EL SERVIDOR: sin sesión → entrar; sin suscripción vigente → aviso con
// el camino para activarla. El contenido de la app solo se envía a quien tiene acceso.
async function Puerta() {
  const sesion = await sesionYAcceso();
  if (!sesion) redirect('/app/entrar');
  if (!sesion.acceso?.con_acceso) return <SinAcceso email={sesion.email} estado={sesion.acceso?.estado ?? null} />;
  return <RefugioCliente usuario={{ id: sesion.id, email: sesion.email }} />;
}

export default function RefugioPage() {
  return (
    <Suspense fallback={<Esqueleto />}>
      <Puerta />
    </Suspense>
  );
}
