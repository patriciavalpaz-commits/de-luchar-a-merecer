import type { Metadata } from 'next';
import Link from 'next/link';
import { Home, KeyRound } from 'lucide-react';
import { PaginaAviso } from '@/components/aviso/PaginaAviso';

export const metadata: Metadata = {
  title: 'Esta página no existe — De Luchar a Merecer',
  robots: { index: false },
};

export default function NoEncontrada() {
  return (
    <PaginaAviso
      titulo="Esta página"
      acento="no existe"
      cuerpo="Puede que el enlace esté incompleto o haya cambiado. Tu refugio y tu avance siguen a salvo."
      principal={
        <Link href="/" className="btn-3d w-full">
          <Home className="size-5" aria-hidden="true" />
          Ir al inicio
        </Link>
      }
      secundaria={
        <Link href="/app/entrar" className="btn-suave">
          <KeyRound className="size-4" aria-hidden="true" />
          Entrar a mi refugio
        </Link>
      }
    />
  );
}
