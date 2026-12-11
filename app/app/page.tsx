import { redirect } from 'next/navigation';

// delucharamerecer.com/app (el enlace del área de miembros de Hotmart) lleva a entrar.
export default function AppPage() {
  redirect('/app/entrar');
}
