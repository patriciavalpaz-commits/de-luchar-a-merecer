import type { Metadata } from 'next';
import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { supabaseServidor } from '@/lib/supabase/servidor';
import { Panel, PanelCargando } from '@/components/admin/Panel';

export const metadata: Metadata = {
  title: 'Tu panel — De Luchar a Merecer',
  robots: { index: false, follow: false },
};

// La puerta se decide EN EL SERVIDOR y otra vez dentro de la base (panel_admin revisa es_admin()):
// sin sesión → entrar; con sesión pero sin ser administradora → aviso, sin ningún dato.
async function Puerta() {
  const supabase = await supabaseServidor();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect('/app/entrar?ir=admin');
  const { data: esAdmin } = await supabase.rpc('es_admin');
  if (esAdmin !== true) {
    return (
      <main className="app-fondo flex min-h-dvh flex-col items-center justify-center px-6 text-center">
        <h1 className="font-[family-name:var(--font-display)] text-[1.75rem] leading-tight font-bold text-[var(--text-primary)]">
          Esta página es solo para la administradora
        </h1>
        <p className="mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-[var(--text-secondary)]">
          Entraste con otro correo. Si eres la dueña, cierra sesión y entra con el correo de administradora.
        </p>
        <Link href="/app/refugio" className="btn-3d mt-8 inline-flex min-h-12 items-center px-8 font-semibold">
          Ir a mi refugio
        </Link>
      </main>
    );
  }
  return <Panel />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<PanelCargando />}>
      <Puerta />
    </Suspense>
  );
}
