import { metadataEtapa, PaginaEtapa } from '@/components/audio/PaginaEtapa';

export const metadata = metadataEtapa('reconocer');

export default function Page() {
  return <PaginaEtapa slug="reconocer" />;
}
