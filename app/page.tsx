// Landing del cuaderno: réplica fiel de la referencia de la dueña (ver components/landing-ref/Landing.tsx).
import { Landing } from '@/components/landing-ref/Landing';
import { MedirVista } from '@/components/medir/Medir';

export default function Page() {
  return (
    <>
      <Landing />
      <MedirVista evento="landing_vista" />
    </>
  );
}
