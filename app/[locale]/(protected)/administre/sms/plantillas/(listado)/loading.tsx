import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { SMS_PLANTILLAS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...SMS_PLANTILLAS} accion>
      <TableSkeleton />
    </CargaPagina>
  );
}
