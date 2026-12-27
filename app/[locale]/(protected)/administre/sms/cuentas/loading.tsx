import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { SMS_CUENTAS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...SMS_CUENTAS} accion>
      <TableSkeleton filters={1} />
    </CargaPagina>
  );
}
