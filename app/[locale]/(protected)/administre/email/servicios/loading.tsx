import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { EMAIL_SERVICIOS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_SERVICIOS}>
      <TableSkeleton filters={1} rows={3} />
    </CargaPagina>
  );
}
