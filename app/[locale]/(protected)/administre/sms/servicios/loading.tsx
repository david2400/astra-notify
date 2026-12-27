import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { SMS_SERVICIOS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...SMS_SERVICIOS}>
      <TableSkeleton filters={1} rows={3} />
    </CargaPagina>
  );
}
