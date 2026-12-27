import { CargaPagina } from '@/components/feedback/carga-pagina';
import { CardsSkeleton } from '@/components/feedback/page-skeletons';
import { SMS_RESUMEN } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...SMS_RESUMEN}>
      <CardsSkeleton />
    </CargaPagina>
  );
}
