'use client';

// Sincroniza el refugio con la cuenta (tabla refugios, protegida por RLS: cada clienta solo
// toca su fila). El celular siempre guarda primero; la nube recibe una copia unos instantes
// después y, si no hay conexión, en cuanto vuelve.

import { supabaseNavegador } from '@/lib/supabase/navegador';
import type { Respuestas } from '../onboarding/contenido';
import type { Datos } from './datos';

export type Usuario = { id: string; email: string };

export type Nube = { datos: Partial<Datos> | null; bienvenida: Respuestas | null };

/** Lo guardado en la cuenta, o null si todavía no hay nada. Lanza si no hay conexión. */
export async function leerNube(userId: string): Promise<Nube | null> {
  const { data, error } = await supabaseNavegador()
    .from('refugios')
    .select('datos, bienvenida')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  return data ? { datos: data.datos as Partial<Datos>, bienvenida: (data.bienvenida as Respuestas | null) ?? null } : null;
}

/** Guarda el avance (y la bienvenida si se pasa). Devuelve false si no se pudo. */
export async function subirNube(userId: string, datos: Datos, bienvenida?: Respuestas | null): Promise<boolean> {
  const fila: Record<string, unknown> = { user_id: userId, datos, actualizado_en: new Date().toISOString() };
  if (bienvenida !== undefined) fila.bienvenida = bienvenida;
  const { error } = await supabaseNavegador().from('refugios').upsert(fila, { onConflict: 'user_id' });
  return !error;
}

export async function borrarNube(userId: string): Promise<boolean> {
  const { error } = await supabaseNavegador().from('refugios').delete().eq('user_id', userId);
  return !error;
}

export async function cerrarSesion() {
  await supabaseNavegador().auth.signOut();
}
