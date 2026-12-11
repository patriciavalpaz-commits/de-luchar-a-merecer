import { NextResponse, type NextRequest } from 'next/server';
import type { EmailOtpType } from '@supabase/supabase-js';
import { supabaseServidor } from '@/lib/supabase/servidor';

// El enlace del correo trae token_hash: funciona aunque lo abra en otro navegador (p. ej. la app de Gmail).
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const tokenHash = url.searchParams.get('token_hash');
  const tipo = (url.searchParams.get('type') ?? 'email') as EmailOtpType;
  if (tokenHash) {
    const supabase = await supabaseServidor();
    const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type: tipo });
    if (!error) return NextResponse.redirect(new URL('/app/refugio', url.origin));
  }
  return NextResponse.redirect(new URL('/app/entrar?error=enlace', url.origin));
}
