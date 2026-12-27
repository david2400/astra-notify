import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { EMAIL_ENVIOS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_ENVIOS}>
      <TableSkeleton cards={6} filters={4} />
    </CargaPagina>
  );
}
