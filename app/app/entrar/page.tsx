import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Entrar } from '@/components/app/entrar/Entrar';

export const metadata: Metadata = {
  title: 'Entrar — Mi Refugio',
  robots: { index: false },
};

async function ConAviso({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { error, ir } = await searchParams;
  return <Entrar errorEnlace={error === 'enlace'} destino={ir === 'admin' ? '/admin' : '/app/refugio'} />;
}

export default function EntrarPage(props: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<Entrar errorEnlace={false} />}>
      <ConAviso searchParams={props.searchParams} />
    </Suspense>
  );
}
