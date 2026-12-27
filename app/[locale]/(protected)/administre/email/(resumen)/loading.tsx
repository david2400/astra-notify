import { CargaPagina } from '@/components/feedback/carga-pagina';
import { CardsSkeleton } from '@/components/feedback/page-skeletons';
import { EMAIL_RESUMEN } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_RESUMEN}>
      <CardsSkeleton cards={9} />
    </CargaPagina>
  );
}
