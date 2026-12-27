import { CargaPagina } from '@/components/feedback/carga-pagina';
import { TableSkeleton } from '@/components/feedback/table-skeleton';
import { EMAIL_CUENTAS } from '@/shared/encabezados';

export default function Loading() {
  return (
    <CargaPagina {...EMAIL_CUENTAS} accion>
      <TableSkeleton filters={1} />
    </CargaPagina>
  );
}
