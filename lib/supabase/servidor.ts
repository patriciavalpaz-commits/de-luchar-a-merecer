import 'server-only';
import { cookies } from 'next/headers';
import { io } from 'next/cache';
import { createServerClient } from '@supabase/ssr';

// Cliente de Supabase para el servidor, con la sesión de la clienta (cookies). Sigue sujeto a RLS.
export async function supabaseServidor() {
  const almacen = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => almacen.getAll(),
      setAll: (lista) => {
        try {
          lista.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // En un componente de servidor no se pueden escribir cookies: el proxy renueva la sesión.
        }
      },
    },
  });
}

export type Acceso = {
  estado: string;
  plan: string | null;
  con_acceso: boolean;
  acceso_hasta: string | null;
  prueba_hasta: string | null;
};

/** Quién es y si puede entrar hoy. Lo decide la base con su propia sesión, nunca el navegador. */
export async function sesionYAcceso(): Promise<{ id: string; email: string; acceso: Acceso | null } | null> {
  // La sesión se valida contra la hora actual: siempre por petición, nunca en el armado estático.
  await io();
  const supabase = await supabaseServidor();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub || typeof claims.email !== 'string') return null;
  const { data: filas } = await supabase.rpc('mi_acceso');
  const acceso = (Array.isArray(filas) ? filas[0] : null) as Acceso | null;
  return { id: claims.sub, email: claims.email, acceso };
}
