import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { EMAIL_PLANTILLAS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_PLANTILLAS} accion>
      <TableSkeleton />
    </CargaPagina>
  );
}
